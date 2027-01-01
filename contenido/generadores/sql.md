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

## Tres consultas SQL resueltas

Hay dos tablas: `clientes`, con `id`, `nombre` y `ciudad`, y `pedidos`, con `id`, `cliente_id` y `total`.

### Cuántos pedidos tiene cada cliente, también quien no tiene ninguno

:::codigo Consulta con LEFT JOIN
SELECT c.nombre, COUNT(p.id) AS pedidos
FROM clientes c
LEFT JOIN pedidos p ON p.cliente_id = c.id
GROUP BY c.id, c.nombre;
:::

Con `JOIN` a secas, quien no ha pedido nada desaparece. Y se cuenta `p.id`, no `*`, porque `COUNT(*)` le pondría un 1.

### Qué clientes han gastado más de 100 euros en total

:::codigo Consulta con GROUP BY y HAVING
SELECT c.nombre, SUM(p.total) AS gastado
FROM clientes c
JOIN pedidos p ON p.cliente_id = c.id
GROUP BY c.id, c.nombre
HAVING SUM(p.total) > 100;
:::

El filtro va en `HAVING` porque se aplica a la suma. `WHERE` mira los pedidos uno a uno, antes de sumarlos.

### Qué pedidos superan la media

:::codigo Consulta con una subconsulta
SELECT id, total
FROM pedidos
WHERE total > (SELECT AVG(total) FROM pedidos);
:::

La consulta de dentro se hace primero y da un solo número. La de fuera compara cada pedido con él.

## Los fallos que más se repiten

- **Olvidar el WHERE.** Un `UPDATE` o un `DELETE` sin `WHERE` afecta a todas las filas.
- **Comparar con NULL usando =.** Nunca da verdadero. Se escribe `IS NULL`.
- **Dejar una coma antes del paréntesis final.** La última columna de un `CREATE TABLE` no lleva coma.
- **Usar AUTO_INCREMENT en SQLite.** Es de MySQL. En SQLite, `INTEGER PRIMARY KEY` ya se numera solo.
- **Filtrar grupos con WHERE.** Para eso está `HAVING`, después del `GROUP BY`.
