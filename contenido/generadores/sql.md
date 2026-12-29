---
titulo: Ejercicios de SQL
corto: SQL
orden: 40
proyecto: generador-sql
buscador: 57 ejercicios de SQL que se corrigen solos
descripcion: Ejercicios de SQL para hacer en el navegador: crear tablas, claves ajenas, insertar, consultas y JOIN. Ejecuta tu consulta y comprueba si funciona.
entrada: Lee el enunciado, escribe tu SQL y se ejecuta de verdad en una base de datos SQLite. Nada de lo que escribes sale de tu ordenador.
---

## Cómo se corrige

En SQL hay muchas maneras de escribir lo mismo. Por eso aquí no se compara tu texto con una respuesta: se ejecuta y se mira el resultado.

- **En las consultas,** tienen que salir las mismas filas que en la solución. Si pones las columnas en otro orden, también vale.
- **Al crear tablas,** se meten datos buenos y malos para ver si tus restricciones frenan los que tienen que frenar.
- **Al insertar, modificar o borrar,** se compara cómo han quedado las tablas.

## Los fallos que más se repiten

- **Olvidar el WHERE.** Un `UPDATE` o un `DELETE` sin `WHERE` afecta a todas las filas.
- **Comparar con NULL usando =.** Nunca da verdadero. Se escribe `IS NULL`.
- **Dejar una coma antes del paréntesis final.** La última columna de un `CREATE TABLE` no lleva coma.
- **Usar AUTO_INCREMENT en SQLite.** Es de MySQL. En SQLite, `INTEGER PRIMARY KEY` ya se numera solo.
- **Filtrar grupos con WHERE.** Para eso está `HAVING`, después del `GROUP BY`.
