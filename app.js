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
  const cuerpo = `Cordial saludo.\r\n\r\nSoy estudiante de ${p.programa}.\r\n\r\nNombre completo: \r\nCentro: \r\nMi consulta es: \r\n\r\nGracias.`;
  $("b-correo").href = `mailto:${p.correo}?subject=${encodeURIComponent(`Consulta de estudiante: ${p.programa}`)}&body=${encodeURIComponent(cuerpo)}`;
  $("b-teams").hidden = $("n-teams").hidden = !p.teams;
  if (p.teams) $("b-teams").href = `https://teams.microsoft.com/l/chat/0/0?users=${encodeURIComponent(p.teams)}`;
  else $("b-teams").removeAttribute("href");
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
  menu.addEventListener("change", () => {
    mostrar(buscar(menu.value));
    // En pantallas bajas, sube la página para que los botones queden a la vista.
    if ($("contacto").getBoundingClientRect().bottom > innerHeight) {
      const quieto = matchMedia("(prefers-reduced-motion:reduce)").matches;
      menu.scrollIntoView({ behavior: quieto ? "auto" : "smooth", block: "start" });
    }
    history.replaceState(null, "", `?programa=${menu.value}`);
  });
  const inicial = buscar(new URLSearchParams(location.search).get("programa"));
  if (inicial) { menu.value = inicial.id; mostrar(inicial); }
}

$("b-copiar").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText($("c-correo").textContent);
    $("copiar-estado").textContent = "Correo copiado.";
  } catch {
    getSelection().selectAllChildren($("c-correo"));
    $("copiar-estado").textContent = "Correo seleccionado. Use la opción Copiar del celular.";
  }
});
iniciar().catch(() => { $("error").hidden = false; });
