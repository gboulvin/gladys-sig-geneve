# SIG Genève

Tarifas y contadores de electricidad, agua y gas de SIG (Services Industriels de Genève), en Suiza.

## Instalación

En Gladys, abra **Integraciones**, luego la tienda de integraciones externas, busque **SIG Genève** y haga clic en **Instalar**. Espere a que arranque el contenedor.

## Configuración

Abra la pestaña **Configuración**. Introduzca las tarifas de su factura SIG en CHF: electricidad y gas por kWh, agua por m³. Opcionalmente, indique por servicio una URL https que devuelva la tarifa en JSON (por ejemplo del portal de datos abiertos de SIG) y el nombre del campo que la contiene: la tarifa se lee entonces en línea (nube) en el intervalo elegido; si no, se usa su valor manual. No hace falta cuenta ni contraseña.

## Uso

La integración crea tres dispositivos: **SIG Electricidad**, **SIG Agua** y **SIG Gas**. Cada uno tiene un valor _tarifa_ (CHF, actualizado con regularidad, con historial) y un valor _índice_ (lectura del contador en kWh o m³) que rellena con la acción de escena descrita abajo.

## Escenas y paneles

**Disparador** _Tarifa modificada_: se emite cuando una tarifa difiere de la anterior (filtro por servicio; variables `energy`, `price`, `previous_price`). **Acciones** _Registrar una lectura de contador_ (servicio y valor, salida `index`) y _Actualizar las tarifas_ (salida `refreshed`). **Widget** _Resumen SIG_: tarifas e índices en vivo, la fuente de cada tarifa y un botón de actualización.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad Gladys](https://community.gladysassistant.com) o abra una incidencia en el [repositorio de GitHub](https://github.com/gboulvin/gladys-sig-geneve/issues).
