# Validación visual del scroll de escritorio

## Estado original
La prueba automatizada renderizaba 60 llamadas, pero no confirmaba que la barra vertical permitiera llegar a la última fila. La comprobación manual seguía pendiente.

## Prueba y resultado
- Se copió el ejecutable validado a un directorio temporal aislado y se preparó una ficha del 31/12/2026 con 60 llamadas sintéticas.
- La captura inicial mostró las filas 1–12 y el resumen de 60 llamadas.
- Se arrastró la barra vertical hasta el extremo inferior: quedaron visibles las filas 49–60, incluida la 60, y permanecieron visibles el resumen y el estado de la ficha.
- Al cerrar, se verificó que la ficha temporal conservara las 60 llamadas; luego se eliminó únicamente el directorio aislado de la prueba.
- No se modificaron las fichas ni el ejecutable del cliente.
