"// L�gica de clientes" 
const functions = require("firebase-functions");
const admin = require("firebase-admin");

admin.initializeApp();
const db = admin.firestore();

exports.crearVenta = functions.https.onCall(async (data, context) => {
  const { clienteId, usuarioId, productos } = data;

  // Calcular total
  let total = 0;
  productos.forEach(p => total += p.cantidad * p.precioUnitario);

  // Crear documento de venta
  const ventaRef = await db.collection("ventas").add({
    clienteId,
    usuarioId,
    fecha: admin.firestore.FieldValue.serverTimestamp(),
    total
  });

  // Subcolección detalle
  for (const p of productos) {
    await ventaRef.collection("detalle").add({
      productoId: p.id,
      cantidad: p.cantidad,
      precioUnitario: p.precioUnitario,
      subtotal: p.cantidad * p.precioUnitario
    });

    // Descontar stock
    await db.collection("productos").doc(p.id).update({
      stock: admin.firestore.FieldValue.increment(-p.cantidad)
    });
  }

  return { idVenta: ventaRef.id, total };
});
