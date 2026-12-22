# Directorio de líderes de programa · ECBTI

Página para que los estudiantes contacten al líder de su programa.
Dirección: https://u-nacional-abierta-y-a-distancia.github.io/lideres-ecbti/

**No cambie el nombre del repositorio ni el de la organización: el QR impreso dejaría de funcionar.**

## Actualizar un contacto

Todos los contactos están en `contactos.json`.

1. Consulte el dato en https://directorio.unad.edu.co/. No lo deduzca.
2. En GitHub, abra `contactos.json` y pulse el lápiz (Edit this file).
3. Busque el programa y cambie solo lo que va entre comillas:
   - `lider`: nombre, como aparece en el directorio.
   - `correo`: correo del programa.
   - `teams`: correo institucional individual del líder. El del programa no sirve. Si no lo tiene, escriba `null`, sin comillas, y el botón desaparece.
4. Si revisó todos los contactos, cambie `verificado` por la fecha de hoy (`AAAA-MM-DD`). Si cambió solo uno, no la toque.
5. Pulse **Commit changes**. La página se actualiza en unos minutos.
6. Abra la página, elija el programa, copie el correo y pruebe el botón de Teams.

No cambie los `id`: forman parte de los enlaces de cada programa.

## Receso

En `receso`, dentro de `contactos.json`:

- `ultimoDia`: último día de atención.
- `desde`: día en que aparece el aviso de receso.
- `regreso`: `null` mientras no haya fecha oficial. Cuando la confirmen, escríbala entre comillas, por ejemplo `"2027-01-20"`. El aviso se quita solo ese día.

## Si algo falla

- **"No se pudieron cargar los contactos":** falta una coma o una comilla en `contactos.json`. En GitHub, abra **History** y recupere la versión anterior.
- **Cuándo revisar:** al regresar del receso, al inicio de cada periodo y cada vez que cambie un líder.
