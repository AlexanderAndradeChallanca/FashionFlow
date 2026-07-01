const express = require('express');
const router = express.Router();
const Producto = require('../models/Producto');

router.post('/chat', async (req, res) => {
  try {
    const { mensaje } = req.body;
    if (!mensaje) return res.status(400).json({ error: 'El campo mensaje es requerido' });

    const productos = await Producto.findAll();
    const totalProductos = productos.length;
    const stockTotal = productos.reduce((s, p) => s + p.stockActual, 0);
    const stockBajo = productos.filter(p => p.stockActual <= p.stockMinimo);
    const gananciaPotencial = productos.reduce((s, p) => s + (parseFloat(p.precioVenta) - parseFloat(p.precioCompra)) * p.stockActual, 0);
    const masVendidos = productos.filter(p => p.stockActual < 10);
    const sobreStock = productos.filter(p => p.stockActual > 50);

    const analisis = `
**ESTADO ACTUAL DEL INVENTARIO FASHIONFLOW**
- Total de productos: ${totalProductos}
- Stock total en almacén: ${stockTotal} unidades
- Productos con stock bajo (≤ mínimo): ${stockBajo.length}
- Ganancia potencial total: $${gananciaPotencial.toFixed(2)}
- Productos con riesgo de desabastecimiento (< 10): ${masVendidos.length}
- Productos con sobrestock (> 50): ${sobreStock.length}
`;

    const msg = mensaje.toLowerCase();
    let respuesta = '';

    if (msg.includes('hola') || msg.includes('buenos') || msg.includes('saludo')) {
      respuesta = '¡Hola! Soy el Agente Residente de FashionFlow. Estoy aquí para ayudarte con el análisis de tu inventario, recomendaciones de compra, estrategias de precios y más. ¿En qué puedo asistirte hoy?';
    } else if (msg.includes('stock bajo') || msg.includes('reponer') || msg.includes('comprar') || msg.includes('alerta')) {
      if (stockBajo.length === 0) {
        respuesta = '¡Excelentes noticias! No hay productos con stock bajo actualmente. Todos los niveles de inventario están saludables.';
      } else {
        const lista = stockBajo.map(p => `  • ${p.nombre} (Talla ${p.talla}) — Stock actual: ${p.stockActual} / Mínimo: ${p.stockMinimo}`).join('\n');
        respuesta = `🔔 **Alertas de Stock Bajo:**\n\nSe recomienda reponer urgentemente los siguientes productos:\n${lista}\n\n💡 *Sugerencia: Realiza pedidos de compra para evitar roturas de stock y pérdida de ventas.*`;
      }
    } else if (msg.includes('ganancia') || msg.includes('rentabilidad') || msg.includes('precio') || msg.includes('margen')) {
      const promedio = totalProductos > 0 ? gananciaPotencial / totalProductos : 0;
      respuesta = `📊 **Análisis de Rentabilidad:**\n\n• Ganancia potencial total del inventario: **$${gananciaPotencial.toFixed(2)}**\n• Margen promedio por producto: **$${promedio.toFixed(2)}**\n\n💡 *Recomendación: Considera aumentar precios en productos de alta demanda o aplicar descuentos estratégicos en sobrestock para liberar capital.*`;
    } else if (msg.includes('sobrestock') || msg.includes('demasiado') || msg.includes('exceso') || msg.includes('liquidar')) {
      if (sobreStock.length === 0) {
        respuesta = 'No hay productos con sobrestock crítico. ¡El inventario está bien equilibrado!';
      } else {
        const lista = sobreStock.map(p => `  • ${p.nombre} — ${p.stockActual} unidades (inversión: $${(p.stockActual * parseFloat(p.precioCompra)).toFixed(2)})`).join('\n');
        respuesta = `📦 **Productos con Sobrestock (>50 unidades):**\n${lista}\n\n💡 *Estrategia recomendada: Implementa promociones 2x1, combos o descuentos por volumen para rotar este inventario rápidamente.*`;
      }
    } else if (msg.includes('recomendación') || msg.includes('consejo') || msg.includes('estrategia') || msg.includes('mejorar')) {
      respuesta = '🚀 **Recomendaciones Estratégicas para FashionFlow:**\n\n';
      if (stockBajo.length > 0) respuesta += '1️⃣ **Reabastecimiento prioritario** — Los productos con stock bajo necesitan reposición urgente para evitar pérdida de ventas.\n';
      if (sobreStock.length > 0) respuesta += '2️⃣ **Campaña de liquidación** — Aplica descuentos progresivos en sobrestock para recuperar inversión.\n';
      respuesta += '3️⃣ **Análisis de tendencias** — Monitorea las categorías más vendidas (Casacas, Polos, Shorts, Pantalones) y ajusta tu mix de productos.\n';
      respuesta += '4️⃣ **Precios dinámicos** — Revisa periódicamente los márgenes y ajusta precios según demanda estacional.\n';
      respuesta += '5️⃣ **Rotación de inventario** — Implementa la metodología FIFO para minimizar pérdidas por obsolescencia.\n';
    } else if (msg.includes('todo') || msg.includes('inventario') || msg.includes('reporte') || msg.includes('resumen') || msg.includes('general')) {
      respuesta = analisis + '\n\n💡 *¿Necesitas alguna recomendación específica? Pregúntame sobre stock bajo, rentabilidad, sobrestock o estrategias comerciales.*';
    } else if (msg.includes('gracias') || msg.includes('bye') || msg.includes('adiós')) {
      respuesta = '¡De nada! Estoy aquí 24/7 para ayudarte con la gestión de FashionFlow. Si tienes más preguntas, no dudes en consultarme. ¡Éxito con tus ventas! 🚀';
    } else {
      respuesta = analisis + `\n\n📌 **Respecto a tu consulta:** "${req.body.mensaje}"\n\nHe analizado la base de conocimiento de FashionFlow. Puedo ayudarte con:\n• Alertas de stock bajo y reposición\n• Análisis de rentabilidad y márgenes\n• Detección de sobrestock\n• Estrategias comerciales personalizadas\n• Reportes generales del inventario\n\n¿Sobre qué aspecto te gustaría profundizar?`;
    }

    res.json({ respuesta });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
