import { type Company, euro, deliveryDaysOf, deliveryDaysEuOf, shippingOf } from "../company-type";
import { DELIVERY_DAYS_IN_STOCK, EU_DELIVERY_DAYS } from "@/config/shipping";

/**
 * Tradução para o português do Brasil de ../checkout-texts.ts (mesmas chaves e os mesmos
 * marcadores entre chaves). Apenas a versão alemã é vinculante.
 *
 * Termos fixos: Auftragsbestätigung = “confirmação de aceitação”; Eingangsbestätigung =
 * “confirmação de recebimento”; Bestellbestätigung (página após o envio) = “página de
 * confirmação do pedido”; Widerruf = “direito de arrependimento” / “desistir do contrato”.
 */
function build(smallBusiness: boolean | null, domesticCents: number, freeFromCents: number | null, euCents: number | null, delivery: string, deliveryEu: string | null) {
  const eur = (n: number) => euro(n, "pt-BR");
  const vatNote =
    smallBusiness === true
      ? "Nos termos do § 19 UStG (Lei alemã do IVA), não é cobrado IVA. Todos os preços são preços finais."
      : smallBusiness === false
        ? "Todos os preços são preços finais e incluem o IVA legal."
        : "[Informação pendente: situação perante o IVA]";
  const shipNote =
    `Envio dentro da Alemanha ${eur(domesticCents)}` +
    (freeFromCents !== null ? `, envio gratuito a partir de ${eur(freeFromCents)} em mercadorias` : "") +
    (euCents !== null ? `; para a UE ${eur(euCents)}` : "") +
    ". Os custos de envio estão incluídos no valor total.";

  return {
    /** § 312j Abs. 3 BGB: o botão deve indicar claramente a obrigação de pagamento. */
    buyButton: "Finalizar pedido com obrigação de pagamento",

    /** Ver ../checkout-texts.ts: desde 21/11/2026 sem caixa de seleção obrigatória. */
    consents: {
      agb: "Li os {agb} e concordo com a sua aplicação.",
      widerruf: "As informações sobre o seu direito de arrependimento e as exceções (por exemplo, para peças sob medida) estão nas {widerruf}.",
      datenschutz: "Saiba como tratamos os seus dados em nossa {datenschutz}.",
    },

    /** Consentimentos voluntários (caixa de seleção, não marcada previamente, não obrigatória). */
    optionalConsents: {
      carrierEmail:
        "Sim, vocês podem repassar o meu endereço de e-mail à transportadora para que ela me informe sobre a entrega. Posso revogar este consentimento a qualquer momento.",
      newsletter:
        "Sim, quero receber por e-mail a newsletter de {brand} com novidades e ofertas. Posso cancelar a inscrição a qualquer momento. Mais informações na {datenschutz}.",
    },

    /** Exibir imediatamente antes do botão de pedido (§ 312j Abs. 2 BGB). */
    summaryNotes: [
      vatNote,
      shipNote,
      `Prazo de entrega: peças em estoque dentro da Alemanha ${delivery} dias úteis, para os demais países da UE ${deliveryEu ?? "[Informação pendente: prazo de entrega UE]"} dias úteis (em ambos os casos, com pagamento antecipado/PayPal, a partir do dia seguinte ao recebimento do pagamento; nos demais casos, a partir do dia seguinte à celebração do contrato). Envios para países fora da UE somente mediante solicitação; informamos o prazo de entrega antes do seu pedido. Peças sob medida: prazo dentro da Alemanha, veja a página do produto; para outros países somente mediante solicitação.`,
      "Muitas peças são únicas. Verificamos a disponibilidade pessoalmente; o contrato só é celebrado com a nossa confirmação de aceitação por e-mail. Você pode pagar logo após o envio do pedido ou após a confirmação de aceitação.",
      "Peças sob medida estão excluídas do direito de arrependimento.",
    ],

    confirmationNotice:
      "Agradecemos, {name}! Recebemos o seu pedido {orderNo}. Ao enviá-lo, você fez uma oferta de compra vinculante. Agora vamos verificar pessoalmente se a sua peça está disponível e entraremos em contato por e-mail em até três dias úteis. O contrato de compra é celebrado assim que aceitarmos o seu pedido com a nossa confirmação de aceitação. Você pode pagar aqui mesmo, agora, ou após a confirmação de aceitação; se, contra o esperado, a sua peça não estiver disponível, reembolsaremos sem demora os valores já pagos.",

    /** § 356a Abs. 1 BGB */
    withdrawalButtonLabel: "Desistir do contrato",
    /** § 356a Abs. 3 BGB */
    withdrawalConfirmLabel: "Confirmar desistência",
    /** Texto curto na página da função de arrependimento (etapa 2) */
    withdrawalFormIntro:
      "Informe o seu nome, o número do pedido (ou outros dados do pedido, por exemplo a data do pedido e os itens) e o endereço de e-mail para a confirmação de recebimento. Você pode desistir do pedido inteiro ou de apenas alguns itens. Confira os dados e clique em “Confirmar a desistência”.",

    /** Texto alternativo da imagem do aviso harmonizado de garantia (atributo alt). */
    warrantyLabelAlt: "Garantia legal: no mínimo 2 anos – aviso harmonizado da União Europeia",

    mail: {
      orderReceived: {
        subject: "Confirmação de recebimento do seu pedido {orderNo}",
        body: [
          "Olá, {name},",
          "",
          "Agradecemos o seu pedido. Este e-mail apenas confirma que o seu pedido chegou até nós. Ele ainda não constitui a aceitação da sua oferta.",
          "",
          "Seu pedido {orderNo}:",
          "{items}",
          "Valor total: {total}",
          "Endereço de entrega: {shippingAddress}",
          "",
          "Verificamos pessoalmente se a sua peça está disponível e entraremos em contato em até três dias úteis. O contrato de compra é celebrado com a nossa confirmação de aceitação. Você já pode pagar agora por transferência bancária (dados de pagamento e QR code na página de confirmação do pedido) ou após a nossa confirmação de aceitação. Se, contra o esperado, a sua peça não estiver disponível, reembolsaremos sem demora os valores já pagos.",
          "",
          "Atenciosamente,",
          "{brand}",
          "{address} · {phone} · {email}",
        ].join("\n"),
      },
      /** Aceitação = confirmação do contrato em suporte duradouro (§ 312f Abs. 2 BGB). */
      orderAccepted: {
        subject: "Confirmação de aceitação do seu pedido {orderNo}",
        body: [
          "Olá, {name},",
          "",
          "Boa notícia: a sua peça está disponível. Por meio deste e-mail, aceitamos o seu pedido {orderNo} – com isso, o contrato de compra está celebrado.",
          "",
          "{items}",
          "Valor total: {total}",
          "Endereço de entrega: {shippingAddress}",
          "",
          "Pagamento: {paymentInstructions}",
          "",
          "Em anexo, você encontra os nossos Termos e Condições, as informações sobre o direito de arrependimento com o modelo de formulário de arrependimento e o aviso sobre o seu direito legal de garantia. Durante o prazo de arrependimento, você também pode desistir do seu contrato on-line, pelo botão “Desistir do contrato” em nosso site: {link}",
          "",
          "Atenciosamente,",
          "{brand}",
          "{address} · {phone} · {email}",
        ].join("\n"),
      },
      orderDeclined: {
        subject: "Seu pedido {orderNo}: a peça não está mais disponível",
        body: [
          "Olá, {name},",
          "",
          "Infelizmente, a peça do seu pedido {orderNo} não está mais disponível. Por isso, não podemos aceitar o seu pedido; nenhum contrato foi celebrado. Caso você já tenha pago, reembolsaremos o valor sem demora pelo mesmo meio de pagamento.",
          "",
          "Teremos prazer em mostrar a você peças semelhantes ou em confeccionar uma conforme os seus desejos – basta responder a este e-mail.",
          "",
          "Atenciosamente,",
          "{brand}",
        ].join("\n"),
      },
      /** § 356a Abs. 4 BGB: sem demora, com o conteúdo da declaração, data e hora do recebimento. */
      withdrawalReceived: {
        subject: "Confirmação de recebimento da sua desistência",
        body: [
          "Olá, {name},",
          "",
          "Confirmamos o recebimento da sua declaração de arrependimento em {receivedDate}, às {receivedTime}.",
          "",
          "Conteúdo da sua declaração:",
          "{withdrawalContent}",
          "",
          "Este e-mail confirma o recebimento da sua declaração. Envie a mercadoria para: {brand}, {address}. Assim que a mercadoria chegar até nós ou você comprovar a devolução, reembolsaremos o seu pagamento de acordo com as regras das nossas informações sobre o direito de arrependimento. Se houver uma exceção legal ao direito de arrependimento para algum item, informaremos você separadamente.",
          "",
          "Atenciosamente,",
          "{brand}",
          "{address} · {phone} · {email}",
        ].join("\n"),
      },
      newsletterOptIn: {
        subject: "Confirme a sua inscrição na newsletter",
        body: [
          "Olá,",
          "",
          "Alguém – esperamos que tenha sido você – inscreveu este endereço de e-mail na newsletter de {brand}. Confirme a inscrição clicando neste link:",
          "{link}",
          "",
          "Se você não se inscreveu, simplesmente ignore este e-mail. Sem confirmação, você não receberá a newsletter, e excluiremos o seu endereço após 30 dias.",
          "",
          "Você pode cancelar a newsletter a qualquer momento pelo link em cada edição ou por e-mail para {email}.",
          "",
          "Atenciosamente,",
          "{brand}",
        ].join("\n"),
      },
    },

    /** Aviso para salões/empresas (B2B): a loja se destina a consumidores. */
    b2bNotice: "Você está fazendo o pedido como salão, cabeleireiro ou outra empresa? A nossa loja on-line se destina a consumidores. Envie uma solicitação – você receberá uma proposta individual.",
    healthDataNotice:
      "Por favor, não informe aqui dados sobre a sua saúde (por exemplo, doenças ou tratamentos). Não precisamos deles para o atendimento nem para a confecção.",
  };
}

export type CheckoutTexts = ReturnType<typeof build>;

export function checkoutTextsFor(c: Company): CheckoutTexts {
  const s = shippingOf(c);
  return build(c.smallBusiness, s.domesticCents, s.freeFromCents, s.euCents, deliveryDaysOf(c), deliveryDaysEuOf(c));
}

export const checkoutTexts: CheckoutTexts = build(true, 600, 15000, 1500, `${DELIVERY_DAYS_IN_STOCK[0]}–${DELIVERY_DAYS_IN_STOCK[1]}`, `${EU_DELIVERY_DAYS[0]}–${EU_DELIVERY_DAYS[1]}`);
