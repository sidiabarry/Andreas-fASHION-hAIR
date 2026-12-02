import { type Company, UNIVERSAL_ADR } from "../company-type";

const Missing = ({ field, label }: { field: string; label: string }) => (
  <mark data-missing={field}>[Informação pendente: {label}]</mark>
);

export default function Page({ company: c }: { company: Company }) {
  return (
    <>
      <p>
        <strong>Aviso:</strong> Somente a versão em alemão é juridicamente vinculante; esta tradução
        serve apenas para facilitar a compreensão.
      </p>
      <section>
        <h2 id="anbieter">1. Responsável pelo site</h2>
        <p>Informações obrigatórias nos termos do § 5 da Lei alemã de Serviços Digitais (Digitale-Dienste-Gesetz – DDG)</p>
        <p>
          {c.ownerFullName ?? <Missing field="ownerFullName" label="nome e sobrenome completos da titular" />}
          <br />
          Nome comercial: {c.brandName}
          <br />
          {c.legalForm ?? <Missing field="legalForm" label="forma jurídica, por exemplo empresa individual (Einzelunternehmen)" />}
          <br />
          {c.street}
          <br />
          {c.zip} {c.city}
          <br />
          {c.country}
        </p>
      </section>

      <section>
        <h2 id="kontakt">2. Contato</h2>
        <dl>
          <dt>Telefone</dt>
          <dd>{c.phone}</dd>
          <dt>E-mail</dt>
          <dd>{c.email}</dd>
          <dt>Horário de atendimento</dt>
          <dd>{c.hours}</dd>
        </dl>
      </section>

      <section>
        <h2 id="steuer-register">3. IVA e registro</h2>
        {c.vatId ? (
          <p>Número de identificação para fins de IVA nos termos do § 27a da Lei alemã do Imposto sobre o Valor Agregado (Umsatzsteuergesetz – UStG): {c.vatId}</p>
        ) : c.smallBusiness === true ? (
          <p>
            A titular é microempresária (Kleinunternehmerin) nos termos do § 19 da Lei alemã do
            Imposto sobre o Valor Agregado (Umsatzsteuergesetz – UStG). Não é cobrado IVA.
          </p>
        ) : (
          <p>
            Número de identificação para fins de IVA:{" "}
            <Missing field="vatId" label="número de IVA nos termos do § 27a UStG (somente se atribuído) ou regime de microempresária" />
          </p>
        )}
        {c.tradeRegister ? (
          <p>Registro: {c.tradeRegister}</p>
        ) : (
          <p>A empresa não está inscrita no registro comercial (Handelsregister).</p>
        )}
      </section>

      <section>
        <h2 id="streitbeilegung">4. Resolução de conflitos de consumo</h2>
        {c.disputeResolution === "willing" ? (
          <>
            <p>
              Estamos dispostos a participar de procedimentos de resolução de conflitos perante uma
              entidade de conciliação de consumo. A entidade competente é a:
            </p>
            <p>
              {UNIVERSAL_ADR.name}
              <br />
              {UNIVERSAL_ADR.address}
              <br />
              {UNIVERSAL_ADR.web}
            </p>
            <p>
              Declaramos, por meio deste, que participaremos de procedimentos de resolução de
              conflitos perante essa entidade de conciliação de consumo.
            </p>
          </>
        ) : c.disputeResolution === "not_willing" ? (
          <p>
            Não estamos dispostos nem somos obrigados a participar de procedimentos de resolução de
            conflitos perante uma entidade de conciliação de consumo. Se tiver dúvidas ou algum
            problema, escreva diretamente para nós – encontraremos juntos uma solução.
          </p>
        ) : (
          <p>
            <Missing field="disputeResolution" label="decisão sobre a participação em conciliação de consumo (§ 36 VSBG)" />
          </p>
        )}
      </section>

      <section>
        <h2 id="hinweise">5. Informações sobre este site</h2>
        <p>
          Elaboramos o conteúdo deste site com cuidado. As páginas de outros fornecedores para as
          quais há links são de responsabilidade deles. As fotos e os textos deste site são protegidos
          por direitos autorais; por favor, consulte-nos antes de utilizá-los.
        </p>
        <p>
          Responsável pelo conteúdo nos termos do § 18, inciso 2 do MStV (Tratado Interestadual de Mídia alemão):
          <br />
          {c.ownerFullName ?? <Missing field="ownerFullName" label="nome e sobrenome completos da titular" />}, {c.street}, {c.zip} {c.city}
        </p>
      </section>
    </>
  );
}
