import { type Company, addressLine } from "../company-type";
import { fillWiderrufsformular } from "./widerrufsformular";

const Missing = ({ field, label }: { field: string; label: string }) => (
  <mark data-missing={field}>[Informação pendente: {label}]</mark>
);

export default function Page({ company: c }: { company: Company }) {
  const form = fillWiderrufsformular(c);
  const where = c.withdrawalUrl ? (
    <>{c.withdrawalUrl}</>
  ) : (
    <>nosso site, pelo botão “Desistir do contrato” no fim de cada página</>
  );
  return (
    <>
      <p>
        <strong>Aviso:</strong> Somente a versão em alemão é juridicamente vinculante; esta tradução
        serve apenas para facilitar a compreensão. O “direito de arrependimento” (também chamado de
        direito de retratação) corresponde ao “Widerrufsrecht” do direito alemão: o direito do
        consumidor de desistir de um contrato à distância sem indicar motivos.
      </p>
      <section>
        <h2 id="widerrufsbelehrung">1. Informações sobre o direito de arrependimento</h2>
        <h3 id="widerrufsrecht">Direito de arrependimento</h3>
        <p>Você tem o direito de desistir deste contrato no prazo de quatorze dias, sem indicar motivos.</p>
        <p>
          O prazo de arrependimento é de quatorze dias a contar do dia em que você, ou um terceiro
          indicado por você que não seja o transportador, tiver adquirido a posse das mercadorias.
          Se você tiver solicitado várias mercadorias em um único pedido e elas forem entregues
          separadamente, o prazo de arrependimento é de quatorze dias a contar do dia em que você, ou
          um terceiro indicado por você que não seja o transportador, tiver adquirido a posse da
          última mercadoria.
        </p>
        <p>
          Para exercer o seu direito de arrependimento, você deve nos informar (
          {c.ownerFullName ?? <Missing field="ownerFullName" label="nome completo da titular" />}, {c.brandName},{" "}
          {addressLine(c)}, telefone {c.phone}, e-mail {c.withdrawalEmail}) sobre a sua decisão de
          desistir deste contrato por meio de uma declaração inequívoca (por exemplo, carta enviada
          pelo correio ou e-mail). Para isso, você pode usar o modelo de formulário de arrependimento
          anexo, mas o uso dele não é obrigatório.
        </p>
        <p>
          Você também pode exercer o seu direito de arrependimento on-line em {where}. Se você usar
          essa função on-line, enviaremos a você sem demora, em um suporte duradouro (por exemplo,
          por e-mail), uma confirmação de recebimento com informações sobre o conteúdo da declaração
          de arrependimento, bem como a data e a hora do seu recebimento.
        </p>
        <p>
          Para cumprir o prazo de arrependimento, basta que você envie a comunicação sobre o
          exercício do direito de arrependimento antes do término do prazo.
        </p>

        <h3 id="folgen">Consequências do arrependimento</h3>
        <p>
          Se você desistir deste contrato, deveremos reembolsar todos os pagamentos que recebemos de
          você, incluindo os custos de entrega (com exceção dos custos adicionais decorrentes da sua
          escolha de uma modalidade de entrega diferente da entrega padrão mais econômica oferecida
          por nós), sem demora e, no máximo, em até quatorze dias a contar do dia em que recebermos a
          comunicação da sua desistência deste contrato. Para esse reembolso, usaremos o mesmo meio
          de pagamento que você utilizou na transação original, salvo se expressamente acordado de
          outra forma com você; em nenhum caso serão cobradas de você tarifas por esse reembolso.
          Podemos recusar o reembolso até recebermos as mercadorias de volta ou até que você comprove
          tê-las devolvido, o que ocorrer primeiro.
        </p>
        <p>
          Você deve devolver ou entregar as mercadorias a nós sem demora e, em qualquer caso, no
          máximo em até quatorze dias a contar do dia em que nos informar sobre a desistência deste
          contrato. O prazo é cumprido se você enviar as mercadorias antes do término do prazo de
          quatorze dias.
        </p>
        <p>
          {c.returnCosts === "merchant" ? (
            <>Nós arcamos com os custos da devolução das mercadorias.</>
          ) : c.returnCosts === "customer" ? (
            <>Você arca com os custos diretos da devolução das mercadorias.</>
          ) : (
            <Missing field="returnCosts" label="quem arca com os custos de devolução? (decisão da titular)" />
          )}
        </p>
        <p>
          Você só responde por eventual perda de valor das mercadorias se essa perda decorrer de um
          manuseio que não seja necessário para verificar a natureza, as características e o
          funcionamento das mercadorias.
        </p>

        <h3 id="ausschluss">Exclusão ou extinção antecipada do direito de arrependimento</h3>
        <p>Não há direito de arrependimento nos contratos</p>
        <ul>
          <li>
            de fornecimento de mercadorias que não sejam pré-fabricadas e para cuja produção seja
            determinante uma escolha ou definição individual do consumidor, ou que sejam claramente
            adaptadas às necessidades pessoais do consumidor. No nosso caso, isso se aplica a todos os
            produtos identificados como sob medida, por exemplo a prótese capilar sob medida. O mesmo
            vale para extensões que tingimos, cortamos ou confeccionamos conforme as suas
            especificações.</li>
        </ul>
        <p>O direito de arrependimento se extingue antecipadamente nos contratos</p>
        <ul>
          <li>
            de fornecimento de mercadorias lacradas que não sejam adequadas para devolução por
            motivos de proteção da saúde ou de higiene, se o lacre tiver sido removido após a
            entrega. Isso se aplica apenas a produtos que entregamos lacrados e identificamos como tal
            na página do produto.
          </li>
        </ul>
      </section>

      <section>
        <h2 id="formular">2. {form.title}</h2>
        <ul>
          {form.lines.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </section>

      <section>
        <h2 id="online-widerruf">3. Como desistir do contrato pelo nosso site</h2>
        <ol>
          <li>Clique em “Desistir do contrato”. Durante o prazo de arrependimento, o botão fica disponível em todas as páginas do nosso site.</li>
          <li>Informe o seu nome, o número do pedido ou outros dados do pedido e o endereço de e-mail para o qual devemos enviar a confirmação de recebimento. Você também pode desistir de apenas alguns itens de um pedido.</li>
          <li>Confira os dados e clique em “Confirmar a desistência”.</li>
          <li>Enviaremos a você, sem demora, por e-mail, uma confirmação de recebimento com o conteúdo da sua declaração, bem como a data e a hora do recebimento.</li>
        </ol>
        <p>
          A confirmação de recebimento apenas confirma que a sua declaração chegou até nós. Se houver
          uma exceção ao direito de arrependimento para algum item, informaremos você separadamente.
        </p>
      </section>

      <section>
        <h2 id="ruecksendung">4. Orientações para a devolução</h2>
        <p>
          Envie a mercadoria para: {c.brandName}, {addressLine(c)}. Você facilita o nosso trabalho se
          devolver a mercadoria bem protegida – se possível na embalagem original – e incluir o número
          do pedido. Isso não é condição para que o arrependimento seja válido. Você pode experimentar
          as peças capilares com cuidado, como em uma loja; por favor, não as corte, tinja, lave nem
          cole antes do fim do prazo de arrependimento, pois isso pode causar uma perda de valor pela
          qual você responde nos termos das informações sobre o direito de arrependimento.
        </p>
      </section>
    </>
  );
}
