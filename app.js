"use strict";
const $ = (id) => document.getElementById(id);
const ZONA = "-05:00"; // Hora de Colombia
const inicioDe = (fecha) => new Date(`${fecha}T00:00:00${ZONA}`);
const enTexto = (fecha, opciones) => new Intl.DateTimeFormat("es-CO", { timeZone: "America/Bogota", ...opciones }).format(inicioDe(fecha));

function textoDeAviso(receso, ahora) {
  const diaMes = { day: "numeric", month: "long" };
  if (!receso || (receso.regreso && ahora >= inicioDe(receso.regreso))) return ["Atendemos en línea.", false];
  if (ahora < inicioDe(receso.desde)) return [`Atendemos en línea hasta el ${enTexto(receso.ultimoDia, diaMes)}.`, false];
  const vuelta = receso.regreso ? `el ${enTexto(receso.regreso, diaMes)}` : "al regresar. La fecha de regreso está por confirmar";
  return [`Estamos en receso. Puede escribir y su líder responderá ${receso.regreso ? "desde " : ""}${vuelta}.`, true];
}

function mostrar(p) {
  $("contacto").hidden = !p;
  $("copiar-estado").textContent = "";
  if (!p) return;
  $("c-programa").textContent = p.programa;
  $("c-lider").textContent = p.lider;
  const [usuario, dominio] = p.correo.split("@");
  $("c-correo").replaceChildren(usuario, document.createElement("wbr"), `@${dominio}`); // Si no cabe, se parte antes de la @
  $("teams").hidden = !p.teams;
  // Teams puede omitir el mensaje inicial: los datos obligatorios también se muestran en la página.
  const mensaje = `Complete estos datos antes de enviar:\nCordial saludo. Soy estudiante de ${p.programa}.\nNombre completo: \nNúmero de identificación: \nCentro (CEAD, CCAV o UDR): \nMi consulta es: `;
  if (p.teams) $("b-teams").href = `https://teams.microsoft.com/l/chat/0/0?users=${encodeURIComponent(p.teams)}&message=${encodeURIComponent(mensaje)}`;
  else $("b-teams").removeAttribute("href");
  const resumen = $("resumen"); // Frase corta para lectores de pantalla. No existe en copias guardadas de la versión anterior.
  if (resumen) resumen.textContent = `${p.programa}. Líder: ${p.lider}.`;
  const c = $("contacto");
  c.classList.remove("entra");
  void c.offsetWidth;
  c.classList.add("entra");
}

async function iniciar() {
  const respuesta = await fetch("contactos.json", { cache: "no-cache" });
  if (!respuesta.ok) throw new Error(`HTTP ${respuesta.status}`);
  const datos = await respuesta.json();

  const [aviso, enReceso] = textoDeAviso(datos.receso, new Date());
  $("aviso").textContent = aviso;
  document.body.classList.toggle("receso", enReceso);
  $("verificado").textContent = `Contactos verificados el ${enTexto(datos.verificado, { dateStyle: "long" })}.`;

  const menu = $("programa");
  for (const { nivel, titulo } of datos.niveles) {
    const grupo = document.createElement("optgroup");
    grupo.label = titulo;
    for (const p of datos.programas.filter((x) => x.nivel === nivel)) grupo.append(new Option(p.programa, p.id));
    menu.append(grupo);
  }
  const buscar = (id) => datos.programas.find((p) => p.id === id);
  const noEncontrado = $("no-encontrado"); // No existe en copias guardadas de la versión anterior.
  let conTeclado = false;
  menu.addEventListener("keydown", () => { conTeclado = true; });
  menu.addEventListener("pointerdown", () => { conTeclado = false; });
  menu.addEventListener("change", () => {
    mostrar(buscar(menu.value));
    if (noEncontrado) noEncontrado.hidden = true;
    // En pantallas bajas, sube la página para que los botones queden a la vista. Con el teclado no: saltaría en cada flecha.
    if (!conTeclado && $("contacto").getBoundingClientRect().bottom > innerHeight) {
      const quieto = matchMedia("(prefers-reduced-motion:reduce)").matches;
      menu.scrollIntoView({ behavior: quieto ? "auto" : "smooth", block: "start" });
    }
    history.replaceState(null, "", `?programa=${menu.value}`);
  });
  const pedido = new URLSearchParams(location.search).get("programa");
  const inicial = buscar(pedido);
  if (inicial) { menu.value = inicial.id; mostrar(inicial); }
  else if (pedido && noEncontrado) noEncontrado.hidden = false;
}

// Segundo método, para navegadores que niegan el permiso de copiar. Deja el correo seleccionado si también falla.
function copiarSeleccion() {
  const soloTexto = e => { e.clipboardData.setData("text/plain", $("c-correo").textContent); e.preventDefault(); };
  getSelection().selectAllChildren($("c-correo"));
  document.addEventListener("copy", soloTexto);
  let copiado = false;
  try { copiado = document.execCommand("copy"); } catch { /* No disponible: el estudiante copia a mano. */ }
  document.removeEventListener("copy", soloTexto);
  if (copiado) getSelection().removeAllRanges();
  return copiado;
}

$("b-copiar").addEventListener("click", async () => {
  let copiado = true;
  try { await navigator.clipboard.writeText($("c-correo").textContent); } catch { copiado = copiarSeleccion(); }
  $("copiar-estado").textContent = copiado ? "Correo copiado." : "Correo seleccionado. Use la opción Copiar del celular.";
});
const verError = (si) => { $("error").hidden = !si; };
const espera = setTimeout(verError, 10000, true); // Si los contactos llegan después, el error se quita.
iniciar().then(() => verError(false), () => verError(true)).finally(() => clearTimeout(espera));
