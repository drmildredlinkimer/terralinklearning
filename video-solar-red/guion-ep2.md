# Episodio 2 — ¿Cuántas baterías necesitas para un apagón?

## Guion de voz (versión final de Mildred)

Se va la luz. Ocho horas.
Y tú solo quieres tres cosas: que no se dañe la comida, tener luz y no quedarte sin internet.

¿Cuánta batería necesitas para eso?

Depende de algo que casi nadie revisa antes de comprar.

Primero sumas lo que gastan la refri, cuatro bombillos LED y el router en esas ocho horas. En este ejemplo, unos ochocientos vatios hora. Te dejo la cuenta en pantalla.

Ahora viene lo que nadie te dice: una batería no se puede vaciar hasta el fondo.

La de plomo, la de toda la vida, solo la usas hasta la mitad. Si la exiges más, se desgasta mucho más rápido.
La de litio aguanta mucho más.

Entonces, dos baterías con la misma capacidad en la etiqueta. Con la de litio te alcanza una. Con la de plomo necesitas dos.

Ojo: el inversor también tiene que aguantar el arranque de la refri. Revisa eso antes de comprar.

Y si todavía no tienes paneles, hay tres formas de armar el sistema. No todas te dan luz cuando se va la electricidad. Eso es la parte tres.

(≈ 180 palabras, ≈ 70–75 s. "Unos ochocientos" = 757 Wh + 10 % de pérdidas del inversor = 833 Wh, mostrado en pantalla. "Misma capacidad en la etiqueta" = 100 Ah en ambas.)

- Pico de arranque del compresor: se muestra de forma cualitativa (sin cifra), porque varía según el modelo; debe revisarse en la ficha del equipo y del inversor.

## Cálculo (se muestra en pantalla)

| Equipo | Dato de origen | Cálculo para 8 h | Energía |
|---|---|---|---|
| Refrigeradora | 402 kWh/año (modelo top-freezer de 21,8 ft³ certificado ENERGY STAR) | 402 ÷ 365 × 8/24 | 367 Wh |
| 4 bombillos LED | LED de 800 lm ≈ 9 W (FTC) | 4 × 9 W × 8 h | 288 Wh |
| Router + módem | 12,7 W promedio medido (Malmodin et al., 2023) | 12,7 W × 8 h | 102 Wh |
| **Total** | | | **757 Wh** |

- Pérdidas del inversor (+10 %): 757 × 1,10 = **833 Wh**
- Litio LiFePO4, profundidad de descarga 80 %: 833 ÷ 0,8 = **1041 Wh nominales** → 1 batería de 12,8 V × 100 Ah = 1280 Wh ✔
- Plomo-ácido, profundidad de descarga 50 %: 833 ÷ 0,5 = **1666 Wh nominales** → 1 batería de 12 V × 100 Ah = 1200 Wh no alcanza; 2 baterías = 2400 Wh ✔

Cómo se muestra en el video (energía útil por batería):
- Litio: 12,8 V × 100 Ah = 1280 Wh → útil al 80 %: 1024 Wh → 1024 ≥ 833 ✓ → 1 batería
- Plomo-ácido: 12 V × 100 Ah = 1200 Wh → útil al 50 %: 600 Wh → 600 < 833 ✕ → 2 baterías: 1200 Wh útiles ✓

## Supuestos (declarados)

- La refrigeradora consume de forma uniforme durante el día (promedio). En la práctica el compresor cicla.
- 80 % para LiFePO4 es conservador: los fabricantes garantizan típicamente entre 80 % y 95 %. Lo correcto en un diseño real es usar la profundidad de descarga garantizada por el fabricante.
- No se calcula la potencia del inversor (el arranque del compresor exige un pico mayor). Eso es otro cálculo.

## Fuentes (verificadas el 2 de diciembre de 2026 mediante extractos de búsqueda; el entorno no permitió abrir las páginas completas)

- Método (energía × días de autonomía ÷ profundidad de descarga): Penn State, AE 868 — Stand-alone system sizing. Fórmula: B_out = E_crit × T_a / V_sdc; B_rated = B_out / (DOD_a × C_t,rd). https://courses.ems.psu.edu/ae868/node/924
- Pérdidas del inversor "from 5% to 15% depending on the inverter" (se usa 10 %, punto medio) y "Sizing a lead acid battery for a maximum 50% depth of discharge will extend the battery's life": Unbound Solar. https://www.unboundsolar.com/solar-information/battery-bank-sizing
- Refrigeradora 402 kWh/año: ficha ENERGY STAR del modelo Frigidaire FRTE2246AW (top-freezer, 21,8 ft³; norma federal 448 kWh/año). Buscar el modelo en https://www.energystar.gov/productfinder/product/certified-residential-refrigerators/
- LED de 800 lm con unos 9 W (equivalente a incandescente de 60 W): FTC, Shopping for Light Bulbs. https://consumer.ftc.gov/articles/shopping-light-bulbs
- Router + módem 12,7 W promedio (una vivienda medida durante unos dos meses; el propio estudio advierte esa limitación): Malmodin et al. (2023), "Just measure it", Ericsson. https://www.ericsson.com/4ac286/assets/local/about-ericsson/sustainability-and-corporate-responsibility/documents/2023/malmodin2023-just-measure-it.pdf
- LiFePO4: "manufacturer's warranted DoD (usually 80–95% for top-tier LiFePO4)"; plomo-ácido 50 %: SolaX (fabricante; fuente con interés comercial). https://www.solaxpower.com/blogs/depth-of-discharge.html
