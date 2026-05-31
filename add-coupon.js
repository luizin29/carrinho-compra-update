const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function addCoupon() {
  // ─── EDITE OS DADOS DO SEU CUPOM AQUI ───────────────────────────────────────
  const couponData = {
    code: 'PROMO15',            // Código que o usuário vai digitar no carrinho
    discountType: 'percent',    // Tipo: 'percent' (porcentagem) ou 'fixed' (valor fixo em reais)
    discountValue: 15,          // Valor do desconto (ex: 15 para 15% ou R$15.00)
    minOrderValue: 0,           // Subtotal mínimo necessário (0 para sem limite)
    maxUses: null,              // Limite máximo de uso do cupom (null para ilimitado)
    expiresAt: null,            // Data de expiração (null ou ex: new Date('2026-12-31'))
    active: true,               // Se o cupom está ativo
  };
  // ───────────────────────────────────────────────────────────────────────────

  try {
    const created = await prisma.coupon.create({
      data: couponData,
    });
    console.log("🎉 Cupom adicionado com sucesso ao banco de dados!");
    console.log(created);
  } catch (err) {
    if (err.code === 'P2002') {
      console.error(`❌ Erro: O cupom com código "${couponData.code}" já existe no banco de dados!`);
    } else {
      console.error("❌ Erro ao adicionar cupom:", err);
    }
  } finally {
    await prisma.$disconnect();
  }
}

addCoupon();
