import { type Company, UNIVERSAL_ADR, addressLine, anyPayment, countryNames, euro, madeToOrderDaysOf, deliveryDaysOf, deliveryDaysEuOf, shippingOf } from "../company-type";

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
        <h2 id="geltung">§ 1 Âmbito de aplicação e fornecedora</h2>
        <ol>
          <li>
            Estes Termos e Condições Gerais (Termos e Condições) se aplicam a todos os pedidos que
            consumidoras e consumidores (§ 13 BGB) fazem em nossa loja on-line.
          </li>
          <li>
            O contrato é celebrado com{" "}
            {c.ownerFullName ?? <Missing field="ownerFullName" label="nome completo da titular" />} (nome comercial “{c.brandName}”),{" "}
            {addressLine(c)}, telefone {c.phone}, e-mail {c.email}.
          </li>
          <li>O idioma do contrato é o alemão. As traduções servem apenas para facilitar a compreensão.</li>
        <li>Estes Termos e Condições se aplicam somente a consumidoras e consumidores. Salões, cabeleireiros e outras empresas recebem, sob consulta, uma proposta individual com condições próprias.</li>
        </ol>
      </section>

      <section>
        <h2 id="vertragsschluss">§ 2 Celebração do contrato</h2>
        <ol>
          <li>
            A apresentação dos produtos na loja on-line não constitui uma oferta vinculante, mas um
            convite para que você faça um pedido. Muitas peças são únicas e existem em apenas uma
            unidade.
          </li>
          <li>
            Você coloca os produtos na sacola, informa na etapa seguinte os seus dados de contato e de
            entrega e, em seguida, vê um resumo com todas as informações e o preço total. Antes do
            envio, você pode corrigir erros de preenchimento a qualquer momento: com o botão “Voltar”
            do seu navegador, por meio de “Alterar” na sacola ou diretamente nos campos de
            preenchimento. Ao clicar no botão “Finalizar pedido com obrigação de pagamento”, você faz
            uma oferta vinculante de compra das mercadorias que estão na sacola.
          </li>
          <li>
            Logo em seguida, você recebe um e-mail automático informando que o seu pedido foi
            recebido. Essa confirmação de recebimento ainda não constitui a aceitação da sua oferta.
          </li>
          <li>
            Verificamos pessoalmente se a peça está disponível. O contrato é celebrado quando
            aceitamos expressamente o seu pedido por e-mail (confirmação de aceitação) ou enviamos a
            mercadoria a você – o que ocorrer primeiro. Decidimos no prazo de três dias úteis após o
            recebimento do pedido. Se você não receber a aceitação nesse prazo, deixará de estar
            vinculado(a) ao seu pedido; os pagamentos já efetuados serão reembolsados a você sem
            demora.
          </li>
          <li>
            Se uma peça única não estiver mais disponível, informaremos você sem demora. Nesse caso,
            não é celebrado contrato sobre essa peça.
          </li>
          <li>
            Com a confirmação de aceitação, você recebe por e-mail o texto do contrato com estes
            Termos e Condições, as informações sobre o direito de arrependimento e o modelo de
            formulário de arrependimento.
          </li>
        </ol>
      </section>

      <section>
        <h2 id="vertragstext">§ 3 Armazenamento do texto do contrato</h2>
        <p>
          Armazenamos o texto do contrato (os dados do seu pedido e os Termos e Condições vigentes no
          momento do pedido) e o enviamos a você por e-mail. Você pode consultar, salvar e imprimir a
          versão atual dos Termos e Condições nesta página a qualquer momento. Não oferecemos conta de
          cliente na qual pedidos anteriores possam ser consultados.
        </p>
      </section>

      <section>
        <h2 id="preise">§ 4 Preços e custos de envio</h2>
        <ol>
          <li>
            {c.smallBusiness === true ? (
              <>
                Todos os preços são preços finais. Como microempresária nos termos do § 19 da Lei
                alemã do IVA (UStG), não cobramos IVA e, por isso, também não o destacamos.
              </>
            ) : c.smallBusiness === false ? (
              <>Todos os preços são preços finais e incluem o IVA legal.</>
            ) : (
              <Missing field="smallBusiness" label="situação perante o IVA (microempresária: sim/não)" />
            )}
          </li>
          <li>
            A isso se somam os custos de envio: dentro da Alemanha, {eur(ship.domesticCents)} por
            pedido
            {ship.freeFromCents !== null ? <>, com envio gratuito a partir de um valor de mercadorias de {eur(ship.freeFromCents)}</> : null}
            {ship.euCents !== null ? <>; para outros países da União Europeia, {eur(ship.euCents)} por pedido</> : null}
            . Para outros países, informamos os custos de envio sob consulta, antes do pedido. Você vê
            os custos de envio no resumo do pedido antes de enviá-lo.
          </li>
          <li>
            Em entregas para países fora da União Europeia, podem incidir tributos aduaneiros,
            impostos e taxas, que você paga às autoridades competentes.
          </li>
        </ol>
      </section>

      <section>
        <h2 id="zahlung">§ 5 Pagamento</h2>
        {!anyPayment(c) ? (
          <p>
            <Missing field="payments" label="forma de pagamento a definir" />
          </p>
        ) : (
          <>
            <p>Você pode pagar com as seguintes formas de pagamento. Os dados de pagamento aparecem logo após o seu pedido, na página de confirmação do pedido; além disso, nós os enviamos com a confirmação de aceitação.</p>
            <ul>
              {c.payments.prepayment ? (
                <li>
                  <strong>Pagamento antecipado por transferência bancária:</strong> Você pode
                  transferir o valor total imediatamente após o seu pedido, no máximo em até 7 dias
                  após o recebimento da confirmação de aceitação. Enviamos a mercadoria após o
                  recebimento do pagamento. Se o pagamento não for recebido apesar de um lembrete,
                  podemos resolver o contrato.
                </li>
              ) : null}
              {c.payments.paypal ? (
                <li>
                  <strong>PayPal:</strong> Você pode pagar imediatamente após o pedido pelo botão do
                  PayPal na página de confirmação do pedido ou receberá, após a confirmação de
                  aceitação, uma solicitação de pagamento do PayPal. Por favor, pague no máximo até 7
                  dias após a confirmação de aceitação. Para o pagamento, também se aplicam as
                  condições do PayPal. Enviamos após o recebimento do pagamento.
                </li>
              ) : null}
              {c.payments.paypalInstallments ? <li><strong>Pagamento parcelado pelo PayPal:</strong> Se o PayPal oferecer essa opção a você, você poderá pagar o valor em parcelas após uma análise de crédito feita pelo PayPal. Você contrata o crédito parcelado diretamente com o PayPal, como concedente do crédito; aplicam-se as condições e as informações pré-contratuais dele. Nós mesmos não concedemos crédito. O seu contrato de compra conosco não é afetado por isso.</li> : null}
              {c.payments.bankTransfer ? (
                <li>
                  <strong>Fatura (transferência após o recebimento da mercadoria):</strong> O valor da
                  fatura deve ser transferido sem nenhum desconto em até 14 dias após o recebimento
                  da mercadoria. Podemos recusar essa forma de pagamento em casos específicos,
                  especialmente em pedidos de valor elevado ou em entregas para o exterior, e sugerir a
                  você outra forma de pagamento oferecida.
                </li>
              ) : null}
            </ul>
          </>
        )}
      </section>

      <section>
        <h2 id="lieferung">§ 6 Entrega</h2>
        <ol>
          <li>
            Entregamos dentro da Alemanha
            {others.length > 0 ? <> e nos seguintes países: {countryNames(others, "pt-BR")}</> : null}
            . Entregas para outros países são possíveis mediante acordo prévio. O envio é feito por{" "}
            {carrier}.
          </li>
          <li>Prazo de entrega de mercadorias em estoque dentro da Alemanha: {deliveryDaysOf(c)} dias úteis; para os demais países da União Europeia: {euDays ?? <Missing field="deliveryDaysEu" label="prazo de entrega UE" />} dias úteis. Em ambos os casos, com pagamento antecipado ou PayPal, o prazo começa no dia seguinte ao recebimento do pagamento; nos demais casos, no dia seguinte à celebração do contrato. Para países fora da União Europeia, só enviamos mediante consulta prévia; informamos o prazo de entrega antes de você fazer o pedido.</li>
          <li>
            Peças sob medida chegam até você, dentro da Alemanha, em {madeToOrderDaysOf(c)} dias úteis. O prazo começa no dia seguinte àquele em que tivermos recebido todas as informações necessárias para a confecção e – em caso de pagamento antecipado ou PayPal – o pagamento. Peças sob medida para outros países só enviamos mediante consulta prévia; informamos o prazo de entrega antes de você fazer o pedido.
          </li>
          <li>
            Se a mercadoria chegar com danos de transporte visíveis externamente, pedimos que você
            faça a reclamação junto ao entregador e nos informe brevemente. Os seus direitos legais
            não são afetados; o aviso nos ajuda a fazer valer nossos direitos perante a
            transportadora.
          </li>
        </ol>
      </section>

      <section>
        <h2 id="eigentum">§ 7 Reserva de propriedade</h2>
        <p>A mercadoria continua sendo de nossa propriedade até o pagamento integral.</p>
      </section>

      <section>
        <h2 id="massanfertigung">§ 8 Peças sob medida e confecção conforme os seus desejos</h2>
        <ol>
          <li>
            Nos produtos identificados como sob medida, confeccionamos a peça conforme as suas
            informações, por exemplo sobre medida da cabeça, cor do cabelo, densidade, direção dos
            fios e base. Verifique as suas informações com cuidado; nós as discutimos com você antes
            de iniciar a confecção.
          </li>
          <li>
            Para peças sob medida, não há direito de arrependimento (§ 312g Abs. 2 Nr. 1 BGB). Os
            detalhes constam das informações sobre o direito de arrependimento. Os seus direitos em
            caso de defeitos não são afetados.
          </li>
        </ol>
      </section>

      <section>
        <h2 id="widerrufsrecht">§ 9 Direito de arrependimento</h2>
        <p>
          Como consumidora ou consumidor, você tem um direito legal de arrependimento (no direito
          alemão, “Widerrufsrecht”: o direito de desistir de um contrato à distância sem indicar
          motivos). As condições, os prazos e o procedimento, as exceções e a função on-line
          “Desistir do contrato” estão descritos em nossas informações sobre o direito de
          arrependimento.
        </p>
      </section>

      <section>
        <h2 id="gewaehrleistung">§ 10 Garantia legal (responsabilidade por defeitos)</h2>
        <ol>
          <li>
            Aplicam-se os direitos legais em caso de defeitos (§§ 434 ff. BGB). O prazo para
            reclamações por defeitos é de dois anos a contar da entrega da mercadoria.
          </li>
          <li>
            Em caso de defeito, entre em contato conosco: {c.email}, telefone {c.phone}, ou pelo
            correio, no endereço {addressLine(c)}.
          </li>
          <li>
            Só oferecemos uma garantia adicional quando a indicamos expressamente em um produto.
          </li>
          <li>
            As imagens de produtos da loja foram editadas com IA, sobretudo a luz e o fundo; a peça em si
            não é alterada, e o texto alternativo da imagem menciona a edição. Nas extensões, a forma, o
            volume e a disposição são encenados; um aviso junto à imagem indica isso. Fotos e vídeos reais do ateliê são identificados como tais.
          </li>
        </ol>
      </section>

      <section>
        <h2 id="haftung">§ 11 Responsabilidade</h2>
        <ol>
          <li>
            Respondemos de forma ilimitada em caso de dolo e negligência grave, de lesão à vida, ao
            corpo ou à saúde, nos termos da Lei alemã de Responsabilidade pelo Produto
            (Produkthaftungsgesetz) e na medida de uma garantia assumida.
          </li>
          <li>
            Em caso de violação, por negligência leve, de uma obrigação cujo cumprimento é o que
            possibilita a execução adequada do contrato e em cujo cumprimento você pode regularmente
            confiar (obrigação contratual essencial), a nossa responsabilidade se limita ao dano
            previsível e típico do contrato.
          </li>
          <li>No mais, fica excluída a responsabilidade por negligência leve.</li>
          <li>Os seus direitos em caso de defeitos, nos termos do § 10, não são afetados por estas disposições.</li>
        </ol>
      </section>

      <section>
        <h2 id="pflegeprodukte">§ 12 Produtos de cuidado, adesivos e solventes</h2>
        <p>
          Antes de usar colas, fitas adesivas e solventes, leia e siga as instruções de uso e as
          advertências do fabricante na embalagem e na página do produto. Recomendamos testar um
          produto novo primeiro em uma pequena área da pele. Mantenha esses produtos fora do alcance
          de crianças. Alguns produtos podem ter restrições de envio; informamos isso na página do
          produto.
        </p>
      </section>

      <section>
        <h2 id="streitbeilegung">§ 13 Solução de conflitos de consumo</h2>
        {c.disputeResolution === "willing" ? (
          <p>
            Estamos dispostos a participar de procedimentos de solução de conflitos perante a
            seguinte entidade de conciliação de consumo: {UNIVERSAL_ADR.name}, {UNIVERSAL_ADR.address}, {UNIVERSAL_ADR.web}.
          </p>
        ) : c.disputeResolution === "not_willing" ? (
          <p>
            Não estamos dispostos nem somos obrigados a participar de procedimentos de solução de
            conflitos perante uma entidade de conciliação de consumo.
          </p>
        ) : (
          <p>
            <Missing field="disputeResolution" label="decisão sobre a participação em conciliação de consumo (§ 36 VSBG)" />
          </p>
        )}
      </section>

      <section>
        <h2 id="recht">§ 14 Lei aplicável</h2>
        <p>
          Aplica-se o direito da República Federal da Alemanha, com exclusão da Convenção das Nações
          Unidas sobre Contratos de Compra e Venda Internacional de Mercadorias. Se a sua residência
          habitual for em outro Estado, você continua protegido(a) pelas normas imperativas de
          proteção ao consumidor desse Estado (Art. 6 Abs. 2 da Rom-I-Verordnung, o Regulamento
          Roma I).
        </p>
        <p>
          Última atualização: {c.effectiveDate ?? <Missing field="effectiveDate" label="data a partir da qual os Termos e Condições se aplicam" />}
        </p>
      </section>
    </>
  );
}
