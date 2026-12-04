import { type Company, anyPayment, countryNames, euro, madeToOrderDaysOf, deliveryDaysOf, deliveryDaysEuOf, shippingOf } from "../company-type";

const Missing = ({ field, label }: { field: string; label: string }) => (
  <mark data-missing={field}>[Informação pendente: {label}]</mark>
);

export default function Page({ company: c }: { company: Company }) {
  const ship = shippingOf(c);
  const euDays = deliveryDaysEuOf(c);
  const eur = (n: number) => euro(n, "pt-BR");
  const carrier = c.carrier ?? <Missing field="carrier" label="transportadora" />;
  const others = c.shippingCountries.filter((x) => x !== "DE");
  return (
    <>
      <p>
        <strong>Aviso:</strong> Somente a versão em alemão é juridicamente vinculante; esta tradução
        serve apenas para facilitar a compreensão.
      </p>
      <section>
        <h2 id="versandkosten">1. Custos de envio</h2>
        <dl>
          <dt>Alemanha</dt>
          <dd>
            {eur(ship.domesticCents)} por pedido
            {ship.freeFromCents !== null ? <>; frete grátis para mercadorias a partir de {eur(ship.freeFromCents)}</> : null}
          </dd>
          {ship.euCents !== null ? (
            <>
              <dt>Países da União Europeia</dt>
              <dd>{eur(ship.euCents)} por pedido{others.length === 0 ? <> (entrega mediante combinação prévia)</> : null}</dd>
            </>
          ) : null}
          <dt>Outros países</dt>
          <dd>sob consulta – informamos os custos de envio antes do pedido</dd>
        </dl>
        <p>
          {c.smallBusiness === true ? (
            <>Como microempresária (Kleinunternehmerin) nos termos do § 19 UStG, não cobramos IVA – nem sobre os custos de envio.</>
          ) : c.smallBusiness === false ? (
            <>Todos os preços e custos de envio incluem o IVA legal.</>
          ) : (
            <Missing field="smallBusiness" label="situação quanto ao IVA (microempresária: sim/não)" />
          )}{" "}
          Em entregas fora da União Europeia, podem incidir tarifas alfandegárias, impostos de
          importação e taxas, que você paga aos órgãos competentes.
        </p>
      </section>

      <section>
        <h2 id="lieferzeit">2. Entrega e prazo de entrega</h2>
        <ul>
          <li>
            Enviamos com {carrier}, em embalagem discreta e com rastreamento. Países de entrega:
            Alemanha{others.length > 0 ? <>, {countryNames(others, "pt-BR")}</> : null}; outros países
            mediante combinação prévia.
          </li>
          <li>As peças em estoque chegam até você, dentro da Alemanha, em {deliveryDaysOf(c)} dias úteis e, nos demais países da União Europeia, em {euDays ?? <Missing field="deliveryDaysEu" label="prazo de entrega UE" />} dias úteis – em ambos os casos, no pagamento antecipado e no PayPal, a partir do dia seguinte ao recebimento do pagamento; nos demais casos, a partir do dia seguinte à celebração do contrato. Para países fora da União Europeia, só enviamos mediante consulta; informamos o prazo de entrega antes de você fazer o pedido.</li>
          <li>
            As peças sob medida chegam até você, dentro da Alemanha, em {madeToOrderDaysOf(c)} dias úteis, contados a partir do dia seguinte ao recebimento de todas as informações e – no pagamento antecipado ou no PayPal – do pagamento. Peças sob medida para outros países só enviamos mediante consulta; informamos o prazo de entrega antes de você fazer o pedido.
          </li>
          <li>
            Por razões de segurança, não podemos enviar alguns produtos de cuidado, adesivos e
            solventes para todos os países. Indicamos isso na página do produto.
          </li>
        </ul>
      </section>

      <section>
        <h2 id="zahlungsarten">3. Formas de pagamento</h2>
        <p>
          Após o seu pedido, verificamos pessoalmente a disponibilidade e enviamos a você uma
          confirmação de aceitação do pedido. Você pode pagar logo após o pedido ou após a nossa
          confirmação de aceitação. Se uma peça não estiver disponível, reembolsamos sem demora os
          valores já pagos.
        </p>
        {!anyPayment(c) ? (
          <p>
            <Missing field="payments" label="forma de pagamento ainda a definir" />
          </p>
        ) : (
          <ul>
            {c.payments.prepayment ? (
              <li>
                <strong>Pagamento antecipado por transferência bancária</strong> – pagável logo após o pedido e, no máximo, 7 dias após a
                confirmação de aceitação; envio após o recebimento do pagamento.
                {c.bank ? (
                  <>
                    {" "}Titular da conta: {c.bank.holder}, IBAN: {c.bank.iban}
                    {c.bank.bic ? <>, BIC: {c.bank.bic}</> : null}. Por favor, informe o número do
                    pedido na descrição do pagamento.
                  </>
                ) : (
                  <>{" "}Você receberá os dados bancários com a confirmação de aceitação.</>
                )}
              </li>
            ) : null}
            {c.payments.paypal ? (
              <li>
                <strong>PayPal</strong> – logo após o pedido, pelo botão do PayPal na confirmação do
                pedido, ou após a confirmação de aceitação, por meio de uma solicitação de pagamento
                {c.paypalEmail ? <> (pagamento para {c.paypalEmail})</> : null}
                ; pagável no máximo 7 dias após a confirmação de aceitação. Envio após o recebimento do pagamento.
              </li>
            ) : null}
            {c.payments.paypalInstallments ? <li><strong>Pagamento parcelado pelo PayPal</strong> – desde que o PayPal ofereça essa opção a você; quem concede o crédito é o PayPal, conforme a análise de crédito e as condições dele. Nós mesmos não concedemos crédito.</li> : null}
            {c.payments.bankTransfer ? (
              <li>
                <strong>Fatura</strong> – transferência bancária em até 14 dias após o recebimento da
                mercadoria. Podemos recusar essa forma de pagamento em casos específicos e propor a
                você outra forma de pagamento oferecida.
                {c.bank ? null : <> <Missing field="bank" label="dados bancários" /></>}
              </li>
            ) : null}
          </ul>
        )}
        <p>Não cobramos taxas adicionais pelo pagamento.</p>
      </section>
    </>
  );
}
