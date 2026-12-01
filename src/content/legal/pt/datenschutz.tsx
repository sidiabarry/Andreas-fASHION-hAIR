import { type Company, GOOGLE_IRELAND, LDI_NRW, META_IRELAND, PAYPAL_EUROPE, WHATSAPP_IRELAND, addressLine } from "../company-type";

const Missing = ({ field, label }: { field: string; label: string }) => (
  <mark data-missing={field}>[Informação pendente: {label}]</mark>
);

export default function Page({ company: c }: { company: Company }) {
  const carrier = c.carrier ?? <Missing field="carrier" label="transportadora" />;
  const gmail = c.email.toLowerCase().endsWith("@gmail.com");
  return (
    <>
      <p>
        <strong>Aviso:</strong> Somente a versão em alemão é juridicamente vinculante; esta tradução
        serve apenas para facilitar a compreensão.
      </p>
      <section>
        <h2 id="ueberblick">1. O essencial em poucas palavras</h2>
        <ul>
          <li>Este site não utiliza cookies, ferramentas de análise nem rastreadores de publicidade.</li>
          <li>As fontes e os vídeos ficam hospedados em nosso próprio servidor. Ao acessar o site, nenhum dado é transmitido ao Google, ao YouTube, à Meta ou a empresas semelhantes.</li>
          <li>Tratamos seus dados somente para processar seu pedido ou sua solicitação, para cumprir obrigações legais e – apenas com o seu consentimento – para enviar nossa newsletter.</li>
          <li>Por favor, não nos envie dados de saúde (detalhes no item 8).</li>
        </ul>
      </section>

      <section>
        <h2 id="verantwortliche">2. Controladora</h2>
        <p>
          A controladora (responsável pelo tratamento de dados) deste site, nos termos do Regulamento
          Geral sobre a Proteção de Dados (RGPD; em alemão, DSGVO), é:
        </p>
        <p>
          {c.ownerFullName ?? <Missing field="ownerFullName" label="nome completo da titular" />} ({c.brandName})
          <br />
          {addressLine(c)}
          <br />
          Telefone: {c.phone}
          <br />
          E-mail: {c.email}
        </p>
        <p>
          Não somos legalmente obrigados a designar um encarregado de proteção de dados. Para
          qualquer questão sobre proteção de dados, você pode entrar em contato conosco pelos dados
          indicados acima.
        </p>
      </section>

      <section>
        <h2 id="hosting">3. Hospedagem e arquivos de log do servidor</h2>
        <p>
          Nosso site é hospedado por {c.hostingProvider.name}, {c.hostingProvider.address}. A cada
          acesso, o servidor trata os dados tecnicamente necessários que o seu navegador transmite
          automaticamente: endereço IP, data e hora, página acessada, volume de dados transferido,
          código de status, URL de referência (referrer) e informações sobre o navegador e o sistema
          operacional.
        </p>
        <p>
          Precisamos desses dados para disponibilizar o site, garantir sua segurança e repelir
          ataques. A base legal é o art. 6º, parágrafo 1, alínea f, do RGPD; nosso interesse legítimo
          consiste em um site seguro e em bom funcionamento. Não analisamos os arquivos de log para
          fins estatísticos ou de marketing nem os combinamos com outros dados. A empresa de
          hospedagem armazena os arquivos de log apenas por um período curto, tecnicamente
          necessário, e depois os exclui automaticamente.
        </p>
        <p>
          Firmamos com a empresa de hospedagem um contrato de tratamento de dados em nosso nome
          (contrato com operador) nos termos do art. 28 do RGPD. Sobre a transferência para os EUA,
          veja o item 13.
        </p>
      </section>

      <section>
        <h2 id="endgeraet">4. Armazenamento no seu navegador (sem cookies, sem rastreamento)</h2>
        <p>
          Para que sua sacola seja mantida enquanto você continua navegando, salvamos os itens
          escolhidos no armazenamento local do seu navegador (localStorage). Essas informações
          permanecem no seu dispositivo e só são transmitidas a nós quando você envia um pedido. Você
          pode apagá-las a qualquer momento esvaziando a sacola ou removendo os dados do site no seu
          navegador.
        </p>
        <p>
          Esse armazenamento é estritamente necessário para oferecer a sacola que você solicitou
          expressamente. Por isso, não é necessário consentimento, conforme o § 25 Abs. 2 Nr. 2 da Lei
          alemã de Proteção de Dados em Telecomunicações e Serviços Digitais
          (Telekommunikation-Digitale-Dienste-Datenschutz-Gesetz – TDDDG). Na medida em que dados
          pessoais forem tratados nesse contexto, a base legal é o art. 6º, parágrafo 1, alínea b, do
          RGPD (procedimentos preliminares à celebração de um contrato).
        </p>
      </section>

      <section>
        <h2 id="inhalte">5. Fontes, imagens e vídeos</h2>
        <p>
          Todas as fontes, fotos e vídeos deste site são fornecidos a partir da nossa própria
          hospedagem. Nenhum conteúdo de terceiros (por exemplo, Google Fonts, YouTube ou Vimeo) é
          carregado.
        </p>
      </section>

      <section>
        <h2 id="anfragen">6. Contato, atendimento e solicitações</h2>
        <p>
          Quando você entra em contato conosco por formulário, e-mail ou telefone – por exemplo, para
          um atendimento, uma peça sob medida ou uma solicitação de salão –, tratamos as informações
          que você nos fornece (em geral, nome, endereço de e-mail, eventualmente número de telefone e
          sua mensagem).
        </p>
        <p>
          A finalidade é responder à sua solicitação. A base legal é o art. 6º, parágrafo 1, alínea b,
          do RGPD, quando a sua solicitação visa a um contrato; nos demais casos, o art. 6º,
          parágrafo 1, alínea f, do RGPD (nosso interesse legítimo em responder a solicitações).
          Excluímos as solicitações assim que forem concluídas, caso não resulte delas um contrato, e
          no máximo 12 meses após o último contato. Se for celebrado um contrato, aplicam-se os prazos
          do item 15.
        </p>
        <p>
          Os dados dos formulários são armazenados em nosso banco de dados (veja o item 12). Para as
          notificações por e-mail, utilizamos um serviço de envio de e-mails (veja o item 12). Se você
          quiser, encaminhamos também a sua consulta pelo Telegram; caso contrário, a titular recebe lá
          apenas um aviso curto sem os seus dados (item 12, “Aviso à titular pelo Telegram”).
        </p>
        {gmail ? (
          <p>
            Nossa caixa de e-mail é fornecida por {GOOGLE_IRELAND} (Gmail). Por isso, os e-mails que
            você nos envia e as nossas respostas ficam armazenados em servidores do Google; nesse
            processo, dados também podem ser transferidos para os EUA (veja o item 13).
          </p>
        ) : null}
      </section>

      <section>
        <h2 id="whatsapp">7. Contato por WhatsApp</h2>
        {c.social?.whatsapp ? (
          <>
            <p>
              Se quiser, você também pode nos escrever pelo WhatsApp. O fornecedor é {WHATSAPP_IRELAND}.
              O WhatsApp é um serviço do grupo Meta; nesse processo, dados também podem ser
              transferidos para os EUA. O WhatsApp trata, sob sua própria responsabilidade, o seu número
              de telefone, o seu perfil, os metadados da comunicação (por exemplo, o horário) e –
              dependendo das suas configurações – a sua agenda de contatos. Os detalhes constam da
              política de privacidade do WhatsApp.
            </p>
            <p>
              Usamos as mensagens apenas para responder à sua solicitação e – se você fizer um pedido
              pelo WhatsApp – para processar o seu pedido. Para um pedido, pedimos no chat os dados
              necessários (nome, endereço de entrega, as peças desejadas e a forma de pagamento);
              aplica-se então o item 9. A base legal é o art. 6º, parágrafo 1, alínea b ou alínea f,
              do RGPD. Excluímos as conversas após a conclusão, no máximo após 12 meses; para pedidos,
              aplicam-se os prazos de guarda do item 15. Se não quiser usar o WhatsApp, você pode nos contatar a qualquer momento por
              e-mail ou telefone. Por favor, não nos envie dados de saúde pelo WhatsApp.
            </p>
          </>
        ) : (
          <p>No momento, não oferecemos contato por aplicativos de mensagens.</p>
        )}
      </section>

      <section>
        <h2 id="gesundheitsdaten">8. Por favor, sem dados de saúde</h2>
        <p>
          Muitas de nossas clientes e muitos de nossos clientes usam peças capilares por motivos de
          saúde. Para o atendimento, o pedido e a peça sob medida, não precisamos conhecer esses
          motivos. Por isso, nossos formulários não pedem dados de saúde, e pedimos que você não nos
          informe nada sobre doenças, tratamentos ou diagnósticos. Para uma peça sob medida, bastam as
          medidas da cabeça, a cor, o comprimento do cabelo e o penteado desejado.
        </p>
        <p>
          Se, ainda assim, você nos informar dados de saúde, trata-se de categorias especiais de dados
          pessoais nos termos do art. 9º do RGPD. Nesse caso, não utilizamos essas informações e as
          excluímos assim que as percebermos, a menos que, excepcionalmente, precisemos delas para
          responder à sua solicitação. Nessa hipótese, pedimos antes o seu consentimento explícito
          (art. 9º, parágrafo 2, alínea a, do RGPD), que você pode revogar a qualquer momento.
        </p>
      </section>

      <section>
        <h2 id="bestellung">9. Pedido e execução do contrato</h2>
        <p>
          Para o seu pedido, tratamos nome, endereço de entrega e de cobrança, endereço de e-mail,
          eventualmente número de telefone, os itens pedidos, os preços, as informações de pagamento e
          de envio, bem como a sua mensagem para nós. Os campos obrigatórios estão identificados; sem
          essas informações, não podemos celebrar nem cumprir o contrato.
        </p>
        <p>
          As bases legais são o art. 6º, parágrafo 1, alínea b, do RGPD (procedimentos preliminares e
          execução do contrato) e, para a guarda de faturas e comprovantes contábeis, o art. 6º,
          parágrafo 1, alínea c, do RGPD, em conjunto com as obrigações da legislação tributária e
          comercial (veja o item 15).
        </p>
        <p>
          Para a entrega, repassamos nome e endereço de entrega à transportadora {carrier}. Só
          repassamos seu endereço de e-mail ou número de telefone à transportadora se você tiver
          consentido expressamente no processo de pedido, para que ela possa informar você sobre a
          entrega (art. 6º, parágrafo 1, alínea a, do RGPD). Você pode revogar esse consentimento a
          qualquer momento, com efeitos para o futuro.
        </p>
      </section>

      <section>
        <h2 id="zahlung">10. Pagamento</h2>
        {c.payments.prepayment || c.payments.bankTransfer ? (
          <p>
            No pagamento por transferência bancária, tratamos as informações que recebemos com a sua
            transferência (nome, dados bancários, valor, descrição do pagamento) para vinculá-la ao seu
            pedido (art. 6º, parágrafo 1, alíneas b e c, do RGPD). O seu banco e o nosso banco tratam
            os dados sob sua própria responsabilidade.
          </p>
        ) : null}
        {c.payments.paypal ? (
          <p>
            Se você pagar com PayPal, transmitimos os dados necessários para o pagamento (nome,
            endereço de e-mail, valor, número do pedido e, eventualmente, endereço de entrega) a{" "}
            {PAYPAL_EUROPE}. O PayPal trata esses dados como controlador independente, entre outras
            finalidades para a prevenção de fraudes e, eventualmente, para a análise de crédito; nesse
            processo, podem ocorrer transferências para países terceiros. A base legal para a nossa
            transmissão é o art. 6º, parágrafo 1, alínea b, do RGPD. Seus direitos perante o PayPal e
            outras informações constam da declaração de privacidade do PayPal em
            https://www.paypal.com/de/legalhub/privacy-full.
          </p>
        ) : null}
        {!c.payments.prepayment && !c.payments.bankTransfer && !c.payments.paypal ? (
          <p>
            <Missing field="payments" label="forma de pagamento ainda a definir" />
          </p>
        ) : null}
      </section>

      <section>
        <h2 id="widerruf">11. Arrependimento pelo nosso site</h2>
        <p>
          Quando você exerce o direito de arrependimento de um contrato pela nossa função de
          arrependimento (“Desistir do contrato”), tratamos seu nome, as informações do pedido, seu
          endereço de e-mail e a data e a hora do recebimento. Enviamos a você uma confirmação de
          recebimento por e-mail e processamos o arrependimento. A base legal é o art. 6º,
          parágrafo 1, alínea c, do RGPD, em conjunto com o § 356a do Código Civil alemão (Bürgerliches
          Gesetzbuch – BGB), bem como o art. 6º, parágrafo 1, alínea b, do RGPD.
        </p>
      </section>

      <section>
        <h2 id="dienstleister">12. Prestadores de serviços (operadores)</h2>
        <p>
          Utilizamos prestadores de serviços cuidadosamente selecionados, que tratam dados somente
          conforme as nossas instruções (operadores; no texto do RGPD, “subcontratantes”). Com eles,
          firmamos contratos de tratamento de dados em nosso nome nos termos do art. 28 do RGPD.
        </p>
        <ul>
          <li>
            {c.hostingProvider.name}, {c.hostingProvider.address} – hospedagem do site
          </li>
          {gmail ? <li>{GOOGLE_IRELAND} – caixa de e-mail (Gmail)</li> : null}
          {c.processors.map((p) => (
            <li key={p.name}>
              {p.name} – {p.purpose}; sede ou local do tratamento: {p.country}; base da
              transferência: {p.basis}
            </li>
          ))}
        </ul>
        <h3 id="telegram">Aviso à titular pelo Telegram</h3>
        <p>
          A titular também atende consultas pelo aplicativo de mensagens Telegram. Para isso,
          usamos um bot próprio no Telegram, que envia mensagens para a conta de Telegram dela. O
          Telegram não atua como operador em nosso nome; o Telegram não oferece contrato de
          tratamento de dados.
        </p>
        <p>
          <strong>Sem o seu consentimento</strong> – em pedidos, desistências e consultas em que você
          não marcar a caixa do Telegram – a titular recebe pelo Telegram apenas um aviso curto: o
          tipo de entrada, o número do pedido ou do protocolo, nos pedidos as peças pedidas e o valor
          total e, nas consultas, o assunto escolhido. Nesse caso, não enviamos ao Telegram o seu
          nome, endereço, e-mail, telefone nem a sua mensagem; o Telegram não consegue associar o
          aviso a nenhuma pessoa. A base legal é o art. 6, parágrafo 1, alínea f, do RGPD; o nosso
          interesse legítimo é tratar as entradas com rapidez.
        </p>
        <p>
          <strong>Com o seu consentimento</strong> – a caixa no formulário de consulta – encaminhamos
          à titular, além do e-mail, a sua consulta completa pelo Telegram: nome, e-mail, telefone se
          informado, assunto, os dados do formulário e a sua mensagem. A base legal é o seu
          consentimento (art. 6, parágrafo 1, alínea a, do RGPD) e, para a transferência ao Telegram
          fora da UE, o seu consentimento explícito nos termos do art. 49, parágrafo 1, alínea a, do
          RGPD. O consentimento é voluntário; sem ele, tratamos a sua consulta exatamente da mesma
          forma, por e-mail.
        </p>
        <p>
          O destinatário é a Telegram Messenger Inc., com sede fora do Espaço Econômico Europeu. O
          seu representante na UE, nos termos do art. 27 do RGPD, é o European Data Protection Office
          (EDPO), Avenue Huart Hamoir 71, 1030 Bruxelas, Bélgica. Segundo o Telegram, os dados de
          usuários que se cadastraram no Espaço Econômico Europeu são armazenados em data centers nos
          Países Baixos, e dados são compartilhados com empresas do grupo nas Ilhas Virgens
          Britânicas e em Dubai (Emirados Árabes Unidos). O Telegram é responsável pelo seu próprio
          tratamento (política de privacidade:{" "}
          <a href="https://telegram.org/privacy">telegram.org/privacy</a>).
        </p>
        <p>
          Riscos: não há decisão de adequação da Comissão Europeia para as Ilhas Virgens Britânicas
          nem para os Emirados Árabes Unidos, e entre nós e o Telegram não existem cláusulas
          contratuais-padrão nem outras garantias nos termos do art. 46 do RGPD. Por isso, os seus
          dados talvez não tenham lá uma proteção equivalente, autoridades podem ter acesso a eles e
          pode ser mais difícil fazer valer os seus direitos. Mensagens de um bot não são chats
          secretos com criptografia de ponta a ponta no Telegram.
        </p>
        <p>
          Você pode revogar o seu consentimento a qualquer momento, com efeito para o futuro, por
          exemplo por e-mail para {c.email}. A titular exclui a mensagem do Telegram assim que a sua
          consulta estiver concluída ou você revogar o consentimento, no máximo após 12 meses.
        </p>
      </section>

      <section>
        <h2 id="drittland">13. Transferência para países terceiros</h2>
        <p>
          Alguns prestadores de serviços têm sede nos EUA ou podem tratar dados nesse país. Para os
          EUA, a Comissão Europeia adotou, em 10 de julho de 2023, uma decisão de adequação (EU-US
          Data Privacy Framework – Quadro de Privacidade de Dados UE-EUA). As transferências para
          empresas certificadas nesse quadro baseiam-se no art. 45 do RGPD. Adicionalmente, ou para
          destinatários não certificados, celebramos as cláusulas contratuais-padrão da Comissão
          Europeia (art. 46, parágrafo 2, alínea c, do RGPD). Você pode nos solicitar uma cópia. A base
          aplicável em cada caso consta da lista do item 12.
          Em nossa avaliação, os avisos curtos ao Telegram não transferem os seus dados pessoais para um país terceiro, porque não contêm dados que o Telegram possa associar a você. O encaminhamento de uma consulta completa pelo Telegram baseia-se no seu consentimento explícito (art. 49, parágrafo 1, alínea a, do RGPD; detalhes e riscos no item 12).
        </p>
      </section>

      <section>
        <h2 id="newsletter">14. Newsletter</h2>
        <p>
          Você só recebe nossa newsletter se a assinar expressamente. Após a inscrição, enviamos a
          você um e-mail com um link de confirmação (confirmação dupla, double opt-in). Somente
          depois que você clicar nesse link incluímos você na lista de envio. Excluímos as inscrições
          não confirmadas após 30 dias.
        </p>
        <p>
          Armazenamos seu endereço de e-mail e a data e a hora da inscrição e da confirmação, para
          podermos comprovar o seu consentimento. A base legal é o seu consentimento (art. 6º,
          parágrafo 1, alínea a, do RGPD; § 7 Abs. 2 Nr. 2 da Lei alemã contra a Concorrência Desleal –
          Gesetz gegen den unlauteren Wettbewerb, UWG); guardamos a comprovação com base no art. 6º,
          parágrafo 1, alínea c, em conjunto com o art. 7º, parágrafo 1, do RGPD. Não analisamos
          aberturas nem cliques.
        </p>
        <p>
          Você pode cancelar a assinatura da newsletter a qualquer momento – pelo link presente em
          cada edição ou por mensagem para {c.email}. Em seguida, removemos seu endereço da lista de
          envio; guardamos a comprovação do consentimento por até três anos após o fim do ano em que
          você cancelou a assinatura, para podermos nos defender de eventuais pretensões.
        </p>
      </section>

      <section>
        <h2 id="speicherdauer">15. Prazo de armazenamento</h2>
        <ul>
          <li>Armazenamos os dados do contrato até que ele esteja totalmente executado e o prazo de garantia legal de dois anos tenha terminado.</li>
          <li>Guardamos faturas e comprovantes contábeis por oito anos (§ 147 Abs. 1 e Abs. 3 do Código Tributário alemão – Abgabenordnung, AO).</li>
          <li>Guardamos a correspondência comercial, por exemplo confirmações de pedido e confirmações de aceitação, por seis anos (§ 147 Abs. 1 e Abs. 3 do Código Tributário alemão – Abgabenordnung, AO).</li>
          <li>Os prazos começam a contar no fim do ano civil em que o documento foi gerado. Durante esse período, limitamos o tratamento à guarda.</li>
          <li>Excluímos todos os demais dados assim que deixarem de ser necessários para a finalidade – os prazos constam de cada item.</li>
        </ul>
      </section>

      <section>
        <h2 id="links">16. Links externos e redes sociais</h2>
        <p>
          Em nosso site, incluímos links para os nossos perfis no Instagram e no Facebook, bem como
          para o WhatsApp. São links simples, não plug-ins integrados: o simples acesso ao nosso site
          não transmite dados a essas empresas.
        </p>
        <p>
          Somente quando você clica em um link, a página da empresa é aberta, e ela passa a tratar
          seus dados sob sua própria responsabilidade. O fornecedor do Instagram e do Facebook é{" "}
          {META_IRELAND}; o fornecedor do WhatsApp é {WHATSAPP_IRELAND}. Nesse processo, dados podem
          ser transferidos para os EUA. Os detalhes constam das políticas de privacidade dessas
          empresas.
        </p>
      </section>

      <section>
        <h2 id="rechte">17. Seus direitos</h2>
        <p>Em relação aos seus dados, você tem perante nós os seguintes direitos:</p>
        <ul>
          <li>Acesso (art. 15 do RGPD)</li>
          <li>Retificação (art. 16 do RGPD)</li>
          <li>Apagamento (art. 17 do RGPD)</li>
          <li>Limitação do tratamento (art. 18 do RGPD)</li>
          <li>Portabilidade dos dados (art. 20 do RGPD)</li>
          <li>Revogação de um consentimento com efeitos para o futuro (art. 7º, parágrafo 3, do RGPD); o tratamento realizado até então continua lícito</li>
        </ul>
        <p>
          <strong>Direito de oposição (art. 21 do RGPD):</strong> Na medida em que tratamos dados com
          base no art. 6º, parágrafo 1, alínea f, do RGPD, você pode se opor a qualquer momento, por
          motivos relacionados à sua situação particular. Nesse caso, deixamos de tratar os dados, a
          menos que comprovemos motivos legítimos imperiosos ou que o tratamento sirva para a
          constituição, o exercício ou a defesa de pretensões jurídicas. Após uma oposição, não
          enviaremos mais publicidade a você em nenhuma hipótese.
        </p>
        <p>Para qualquer pedido, basta uma mensagem informal para {c.email}.</p>
      </section>

      <section>
        <h2 id="beschwerde">18. Direito de reclamação</h2>
        <p>
          Você pode apresentar uma reclamação a uma autoridade de controle de proteção de dados
          (art. 77 do RGPD), por exemplo no seu local de residência. A autoridade competente para nós
          é:
        </p>
        <p>
          {LDI_NRW.name}
          <br />
          {LDI_NRW.address}
          <br />
          {LDI_NRW.web}
        </p>
      </section>

      <section>
        <h2 id="sonstiges">19. Segurança, decisões automatizadas, alterações</h2>
        <p>
          A conexão com o nosso site é criptografada por TLS (o que se reconhece por “https://”). Não
          tomamos decisões automatizadas nem realizamos criação de perfis (profiling) nos termos do
          art. 22 do RGPD. Atualizamos esta Política de Privacidade quando o nosso site ou a
          legislação mudam.
        </p>
        <p>
          Versão de: {c.privacyEffectiveDate ?? c.effectiveDate ?? <Missing field="effectiveDate" label="data a partir da qual a Política de Privacidade é válida" />}
        </p>
      </section>
    </>
  );
}
