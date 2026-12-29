---
titulo: Generador de VLSM
corto: VLSM
linea: generadores
orden: 20
tipo: Generador de ejercicios
fecha: 2026
con: HTML, CSS, JavaScript, Claude
imagen: vlsm.webp
alt: Generador de VLSM con una red repartida entre departamentos y enlaces, dibujada en una barra de colores
web: /generadores/vlsm/
boton: Abrir generador
resumen: Reparte una red sin dejar huecos, en cinco niveles.
encorto: te da una red y varios departamentos, cada uno con sus equipos. Tienes que repartirla sin que sobre ni falte sitio.
buscador: Generador de VLSM: cómo es y sus cinco niveles
descripcion: Cómo es mi generador de ejercicios de VLSM: sus cinco niveles, el dibujo del reparto, las pistas que da cuando fallas y quién hizo qué.
---

## Para qué sirve

Con VLSM, cada subred tiene el tamaño que necesita y no uno igual para todas. Es fácil de entender y fácil de fallar: con una subred mal puesta, las de detrás también están mal.

## Los cinco niveles

- **Básico:** tres o cuatro redes locales.
- **Con WAN:** añade los enlaces entre routers, que solo necesitan dos direcciones.
- **Trampas:** los equipos están justo en el límite, como 31 o 63, que es donde más se falla.
- **3.er octeto:** solo redes grandes, de más de 254 equipos.
- **Clase B:** bloques que cruzan el tercer octeto.

## Lo que ayuda a entenderlo

- Una barra dibuja tu reparto mientras escribes. Si dos subredes se pisan, se ve al momento.
- Cuando fallas, te dice por qué: el bloque es pequeño, la red no es múltiplo de su tamaño o te has saltado el orden.
- La solución enseña la tabla completa, ordenada de mayor a menor.

## Quién hizo qué

:::reparto
yo: En clase teníamos dosieres con ejercicios y me parecían pocos, así que le pedí a Claude un generador para practicar más.
ia: Claude escribió el código. Empezó como un artefacto de Claude y ahora está en esta web.
:::
