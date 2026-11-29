import type { Company } from "../company-type";

/**
 * Modelo de formulário de arrependimento (português do Brasil), tradução fiel do
 * Muster-Widerrufsformular da Anlage 2 zu Art. 246a § 1 Abs. 2 Satz 1 Nr. 1 EGBGB
 * (correspondente ao anexo I, parte B, da Diretiva 2011/83/UE). Apenas o formulário alemão é
 * vinculante. `fillWiderrufsformular(company)` substitui a linha “Para …” pelo nome, endereço e
 * e-mail da fornecedora, como exige o modelo.
 */
export const widerrufsformular: { title: string; lines: string[] } = {
  title: "Modelo de formulário de arrependimento",
  lines: [
    "(Se você quiser desistir do contrato, preencha este formulário e devolva-o.)",
    "– Para [aqui o fornecedor deve inserir o seu nome, o seu endereço e o seu endereço de e-mail]:",
    "– Pela presente, eu/nós (*) desisto/desistimos (*) do contrato celebrado por mim/por nós (*) referente à compra das seguintes mercadorias (*)/à prestação do seguinte serviço (*)",
    "– Pedido em (*)/recebido em (*)",
    "– Nome do(s) consumidor(es)",
    "– Endereço do(s) consumidor(es)",
    "– Assinatura do(s) consumidor(es) (somente em caso de comunicação em papel)",
    "– Data",
    "(*) Riscar o que não se aplica.",
  ],
};

/** Formulário com os dados da fornecedora. Sem `ownerFullName` → marcação no texto. */
export function fillWiderrufsformular(c: Company): { title: string; lines: string[] } {
  const owner = `${c.ownerFullName ?? "[Informação pendente: nome da titular]"}, ${c.brandName}`;
  const to = `– Para ${owner}, ${c.street}, ${c.zip} ${c.city}, ${c.country}, e-mail: ${c.withdrawalEmail}:`;
  return { title: widerrufsformular.title, lines: widerrufsformular.lines.map((l, i) => (i === 1 ? to : l)) };
}
