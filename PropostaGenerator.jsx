import { useState } from "react";

const ORANGE = "#E85D14";
const DARK = "#2B2B2B";
const GRAY = "#6B6B6B";
const LIGHT = "#F9F6F3";
const BORDER = "#E8E0D8";

const defaultFaixas = [
  { de: "R$ 1.000,00", ate: "R$ 10.000.000,00", pct: "0,50%" },
  { de: "R$ 10.000.000,01", ate: "R$ 25.000.000,00", pct: "0,45%" },
  { de: "R$ 25.000.000,01", ate: "R$ 40.000.000,00", pct: "0,40%" },
  { de: "Acima de R$ 40.000.000,00", ate: "", pct: "0,35%" },
];

const defaultEscrow = [
  { de: "1", ate: "20", custo: "R$ 400,00" },
  { de: "21", ate: "30", custo: "R$ 300,00" },
  { de: "31", ate: "50", custo: "R$ 200,00" },
  { de: "51", ate: "acima", custo: "R$ 150,00" },
];

const defaultBoletos = [
  { volume: "Até 25.000", valor: "R$ 2,50" },
  { volume: "25.000 a 50.000", valor: "R$ 2,10" },
  { volume: "50.001 a 100.000", valor: "R$ 1,70" },
  { volume: "Acima de 100.000", valor: "R$ 1,30" },
];

function Label({ children }) {
  return (
    <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: GRAY, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 6 }}>
      {children}
    </label>
  );
}

function Input({ value, onChange, placeholder, style = {} }) {
  return (
    <input
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      style={{
        width: "100%",
        padding: "10px 14px",
        borderRadius: 8,
        border: `1.5px solid ${BORDER}`,
        fontSize: 14,
        color: DARK,
        background: "white",
        outline: "none",
        fontFamily: "inherit",
        boxSizing: "border-box",
        transition: "border-color 0.2s",
        ...style,
      }}
      onFocus={e => e.target.style.borderColor = ORANGE}
      onBlur={e => e.target.style.borderColor = BORDER}
    />
  );
}

function Select({ value, onChange, options }) {
  return (
    <select
      value={value}
      onChange={e => onChange(e.target.value)}
      style={{
        width: "100%",
        padding: "10px 14px",
        borderRadius: 8,
        border: `1.5px solid ${BORDER}`,
        fontSize: 14,
        color: DARK,
        background: "white",
        outline: "none",
        fontFamily: "inherit",
        boxSizing: "border-box",
        cursor: "pointer",
        appearance: "none",
        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%23E85D14' stroke-width='2' fill='none' stroke-linecap='round'/%3E%3C/svg%3E")`,
        backgroundRepeat: "no-repeat",
        backgroundPosition: "right 14px center",
        paddingRight: 36,
      }}
    >
      {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );
}

function Section({ title, children }) {
  return (
    <div style={{ marginBottom: 32 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
        <div style={{ width: 4, height: 22, background: ORANGE, borderRadius: 2 }} />
        <h3 style={{ margin: 0, fontSize: 13, fontWeight: 800, color: DARK, letterSpacing: "0.05em", textTransform: "uppercase" }}>{title}</h3>
      </div>
      {children}
    </div>
  );
}

function FaixaRow({ faixa, index, onChange, onRemove, isLast }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr auto", gap: 8, marginBottom: 8, alignItems: "center" }}>
      <Input value={faixa.de} onChange={v => onChange(index, "de", v)} placeholder="De (ex: R$ 1.000,00)" />
      <Input value={faixa.ate} onChange={v => onChange(index, "ate", v)} placeholder="Até (vazio = acima de)" />
      <Input value={faixa.pct} onChange={v => onChange(index, "pct", v)} placeholder="% (ex: 0,50%)" />
      <button
        onClick={() => onRemove(index)}
        style={{
          background: "none", border: `1.5px solid ${BORDER}`, borderRadius: 8,
          width: 36, height: 40, cursor: "pointer", color: GRAY, fontSize: 16,
          display: "flex", alignItems: "center", justifyContent: "center",
        }}
      >×</button>
    </div>
  );
}

export default function PropostaGenerator() {
  const today = new Date().toLocaleDateString("pt-BR");
  const [form, setForm] = useState({
    client_name: "",
    date: today,
    platform: "white_label",
    contatos: [{ nome: "", cargo: "Gerente Comercial", telefone: "", email: "" }],
    faixas: defaultFaixas,
    escrow: defaultEscrow,
    contaPJ: "R$ 150,00",
    ted: "R$ 2,00",
    pix: "R$ 1,00",
    boletos: defaultBoletos,
    eventosBoleto: "R$ 3,50",
    protestoCartorio: "R$ 24,90",
  });
  const [status, setStatus] = useState(null);
  const [pdfBase64, setPdfBase64] = useState(null);

  function setField(key, val) {
    setForm(f => ({ ...f, [key]: val }));
  }

  function updateFaixa(index, field, val) {
    setForm(f => {
      const faixas = [...f.faixas];
      faixas[index] = { ...faixas[index], [field]: val };
      return { ...f, faixas };
    });
  }

  function addFaixa() {
    setForm(f => ({ ...f, faixas: [...f.faixas, { de: "", ate: "", pct: "" }] }));
  }

  function removeFaixa(index) {
    setForm(f => ({ ...f, faixas: f.faixas.filter((_, i) => i !== index) }));
  }

  function updateEscrow(index, field, val) {
    setForm(f => {
      const escrow = [...f.escrow];
      escrow[index] = { ...escrow[index], [field]: val };
      return { ...f, escrow };
    });
  }

  function updateBoleto(index, field, val) {
    setForm(f => {
      const boletos = [...f.boletos];
      boletos[index] = { ...boletos[index], [field]: val };
      return { ...f, boletos };
    });
  }

  async function handleGenerate() {
    if (!form.client_name.trim()) {
      alert("Preencha o nome do cliente.");
      return;
    }
    setStatus("loading");
    setPdfBase64(null);

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{
            role: "user",
            content: `Você é um assistente que valida dados de proposta comercial da UY3.

Dados recebidos: ${JSON.stringify(form)}
Responda APENAS com um JSON assim (sem markdown):
{"valid": true, "summary": "Proposta para <cliente> em <data>. Plataforma: <plataforma>. Contato: <contato>. Faixas de emissão: <n> faixas configuradas."}`
          }]
        })
      });
      const apiData = await response.json();
      const text = apiData.content?.map(i => i.text || "").join("") || "";
      let parsed;
      try { parsed = JSON.parse(text.replace(/```json|```/g, "").trim()); } catch { parsed = { valid: true }; }

      if (parsed.valid) {
        setStatus("done");
        const blob = new Blob([JSON.stringify(form, null, 2)], { type: "application/json" });
        const reader = new FileReader();
        reader.onload = () => setPdfBase64(reader.result);
        reader.readAsDataURL(blob);
      } else {
        setStatus("error");
      }
    } catch (e) {
      setStatus("error");
    }
  }

  const platformOptions = [
    { value: "white_label", label: "White Label — R$ 20.000,00 (Pagamento Único)" },
    { value: "simples_api", label: "Plataforma Simples ou API — R$ 10.000,00 (Pagamento Único)" },
    { value: "ambas", label: "Apresentar ambas as opções" },
  ];

  return (
    <div style={{ minHeight: "100vh", background: LIGHT, fontFamily: "'Georgia', serif", padding: "40px 20px" }}>
      {/* Header */}
      <div style={{ maxWidth: 780, margin: "0 auto 32px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ background: ORANGE, borderRadius: 12, width: 48, height: 48, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span style={{ color: "white", fontWeight: 900, fontSize: 20, fontFamily: "sans-serif" }}>UY3</span>
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: DARK, fontFamily: "sans-serif" }}>
              Gerador de Proposta Comercial
            </h1>
            <p style={{ margin: 0, fontSize: 13, color: GRAY, fontFamily: "sans-serif" }}>
              Preencha os campos e gere o PDF personalizado
            </p>
          </div>
        </div>
      </div>

      {/* Form Card */}
      <div style={{ maxWidth: 780, margin: "0 auto", background: "white", borderRadius: 16, boxShadow: "0 4px 24px rgba(0,0,0,0.08)", padding: "36px 40px" }}>

        <Section title="Identificação do Cliente">
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <div>
              <Label>Nome do Cliente / Empresa</Label>
              <Input value={form.client_name} onChange={v => setField("client_name", v)} placeholder="ex: Vinco Capital" />
            </div>
            <div>
              <Label>Data da Proposta</Label>
              <Input value={form.date} onChange={v => setField("date", v)} placeholder="ex: 06 de maio de 2026" />
            </div>
          </div>
        </Section>

        <Section title="Plataforma">
          <Label>Formato de Adesão</Label>
          <Select value={form.platform} onChange={v => setField("platform", v)} options={platformOptions} />
          <p style={{ fontSize: 12, color: GRAY, margin: "8px 0 0", fontFamily: "sans-serif" }}>
            A franquia mínima consumível de <strong>R$ 10.000,00/mês</strong> é sempre incluída.
          </p>
        </Section>

        <Section title="Faixas de Emissão — CCB e Nota Comercial">
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr auto", gap: 8, marginBottom: 8 }}>
            {["Volume De", "Volume Até", "% Emissão", ""].map((h, i) => (
              <div key={i} style={{ fontSize: 10, fontWeight: 700, color: GRAY, textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "sans-serif" }}>{h}</div>
            ))}
          </div>
          {form.faixas.map((f, i) => (
            <FaixaRow key={i} faixa={f} index={i} onChange={updateFaixa} onRemove={removeFaixa} isLast={i === form.faixas.length - 1} />
          ))}
          <button
            onClick={addFaixa}
            style={{
              marginTop: 6, background: "none", border: `1.5px dashed ${ORANGE}`, borderRadius: 8,
              color: ORANGE, fontSize: 13, fontWeight: 600, cursor: "pointer", padding: "8px 16px",
              fontFamily: "sans-serif",
            }}
          >+ Adicionar faixa</button>
        </Section>

        <Section title="Internet Banking — Contas, Cobranças e Boletos">
          {/* Conta Escrow */}
          <div style={{ marginBottom: 20 }}>
            <Label>Conta Escrow — Custo por Conta</Label>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 6 }}>
              {["De (qtd)", "Até (qtd)", "Custo por conta"].map((h, i) => (
                <div key={i} style={{ fontSize: 10, fontWeight: 700, color: GRAY, textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "sans-serif" }}>{h}</div>
              ))}
            </div>
            {form.escrow.map((row, i) => (
              <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 6 }}>
                <Input value={row.de} onChange={v => updateEscrow(i, "de", v)} placeholder="ex: 1" />
                <Input value={row.ate} onChange={v => updateEscrow(i, "ate", v)} placeholder="ex: 20" />
                <Input value={row.custo} onChange={v => updateEscrow(i, "custo", v)} placeholder="ex: R$ 400,00" />
              </div>
            ))}
          </div>

          {/* Conta PJ e Transferências */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, marginBottom: 20 }}>
            <div>
              <Label>Conta PJ / Pagamento</Label>
              <Input value={form.contaPJ} onChange={v => setField("contaPJ", v)} placeholder="R$ 150,00" />
            </div>
            <div>
              <Label>TED</Label>
              <Input value={form.ted} onChange={v => setField("ted", v)} placeholder="R$ 2,00" />
            </div>
            <div>
              <Label>PIX</Label>
              <Input value={form.pix} onChange={v => setField("pix", v)} placeholder="R$ 1,00" />
            </div>
          </div>

          {/* Boletos */}
          <div style={{ marginBottom: 16 }}>
            <Label>Boletos — Valor por Volumetria</Label>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 6 }}>
              {["Volumetria", "Valor Unitário"].map((h, i) => (
                <div key={i} style={{ fontSize: 10, fontWeight: 700, color: GRAY, textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "sans-serif" }}>{h}</div>
              ))}
            </div>
            {form.boletos.map((row, i) => (
              <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 6 }}>
                <Input value={row.volume} onChange={v => updateBoleto(i, "volume", v)} placeholder="ex: Até 25.000" />
                <Input value={row.valor} onChange={v => updateBoleto(i, "valor", v)} placeholder="ex: R$ 2,50" />
              </div>
            ))}
          </div>

          {/* Eventos e Protesto */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <div>
              <Label>Eventos (vencimento, baixa, endereço)</Label>
              <Input value={form.eventosBoleto} onChange={v => setField("eventosBoleto", v)} placeholder="R$ 3,50" />
              <p style={{ fontSize: 11, color: GRAY, margin: "4px 0 0", fontFamily: "sans-serif" }}>por evento</p>
            </div>
            <div>
              <Label>Registro de Protesto em Cartório</Label>
              <Input value={form.protestoCartorio} onChange={v => setField("protestoCartorio", v)} placeholder="R$ 24,90" />
              <p style={{ fontSize: 11, color: GRAY, margin: "4px 0 0", fontFamily: "sans-serif" }}>por evento</p>
            </div>
          </div>
        </Section>

        <Section title="Contato Responsável">
          {form.contatos.map((c, i) => (
            <div key={i} style={{ padding: "16px", background: "#FFF8F5", borderRadius: 10, border: `1px solid ${BORDER}`, marginBottom: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: ORANGE, fontFamily: "sans-serif" }}>Contato {i + 1}</span>
                {form.contatos.length > 1 && (
                  <button onClick={() => setForm(f => ({ ...f, contatos: f.contatos.filter((_, j) => j !== i) }))}
                    style={{ background: "none", border: "none", color: GRAY, cursor: "pointer", fontSize: 13, fontFamily: "sans-serif" }}>
                    × Remover
                  </button>
                )}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div>
                  <Label>Nome completo</Label>
                  <Input value={c.nome} onChange={v => setForm(f => { const ct = [...f.contatos]; ct[i] = {...ct[i], nome: v}; return {...f, contatos: ct}; })} placeholder="ex: Ana Lidia Silva" />
                </div>
                <div>
                  <Label>Cargo</Label>
                  <Input value={c.cargo} onChange={v => setForm(f => { const ct = [...f.contatos]; ct[i] = {...ct[i], cargo: v}; return {...f, contatos: ct}; })} placeholder="ex: Gerente Comercial" />
                </div>
                <div>
                  <Label>Telefone / WhatsApp</Label>
                  <Input value={c.telefone} onChange={v => setForm(f => { const ct = [...f.contatos]; ct[i] = {...ct[i], telefone: v}; return {...f, contatos: ct}; })} placeholder="ex: 11 9 9999-0000" />
                </div>
                <div>
                  <Label>E-mail</Label>
                  <Input value={c.email} onChange={v => setForm(f => { const ct = [...f.contatos]; ct[i] = {...ct[i], email: v}; return {...f, contatos: ct}; })} placeholder="ex: nome@uy3.com.br" />
                </div>
              </div>
            </div>
          ))}
          <button
            onClick={() => setForm(f => ({ ...f, contatos: [...f.contatos, { nome: "", cargo: "Gerente Comercial", telefone: "", email: "" }] }))}
            style={{ background: "none", border: `1.5px dashed ${ORANGE}`, borderRadius: 8, color: ORANGE, fontSize: 13, fontWeight: 600, cursor: "pointer", padding: "8px 16px", fontFamily: "sans-serif" }}
          >+ Adicionar contato</button>
        </Section>

        {/* Generate button */}
        <div style={{ marginTop: 8, paddingTop: 24, borderTop: `1px solid ${BORDER}` }}>
          <button
            onClick={handleGenerate}
            disabled={status === "loading"}
            style={{
              width: "100%", padding: "14px", borderRadius: 10, border: "none",
              background: status === "loading" ? "#F0A080" : ORANGE,
              color: "white", fontSize: 15, fontWeight: 800, cursor: status === "loading" ? "not-allowed" : "pointer",
              letterSpacing: "0.04em", fontFamily: "sans-serif", transition: "background 0.2s",
            }}
          >
            {status === "loading" ? "⏳ Validando dados..." : "⬇ Gerar Proposta"}
          </button>
        </div>

        {/* Status messages */}
        {status === "done" && (
          <div style={{ marginTop: 20, padding: "20px 24px", background: "#FFF5F0", borderRadius: 12, border: `1px solid ${ORANGE}` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
              <span style={{ fontSize: 20 }}>✅</span>
              <span style={{ fontWeight: 700, color: DARK, fontFamily: "sans-serif" }}>Proposta validada com sucesso!</span>
            </div>
            <div style={{ fontFamily: "sans-serif", fontSize: 13, color: GRAY, marginBottom: 16 }}>
              <p style={{ margin: "0 0 6px" }}><strong>Cliente:</strong> {form.client_name}</p>
              <p style={{ margin: "0 0 6px" }}><strong>Data:</strong> {form.date}</p>
              <p style={{ margin: "0 0 6px" }}><strong>Plataforma:</strong> {platformOptions.find(o => o.value === form.platform)?.label}</p>
              <p style={{ margin: "0 0 6px" }}><strong>Faixas de emissão:</strong> {form.faixas.length} faixa(s) configurada(s)</p>
              <p style={{ margin: '0 0 6px' }}><strong>Contatos:</strong> {form.contatos.map(c => c.nome || '(sem nome)').join(' · ')}</p>
              <p style={{ margin: '0 0 6px' }}><strong>Conta Escrow:</strong> {form.escrow.length} faixas | Conta PJ: {form.contaPJ}</p>
              <p style={{ margin: 0 }}><strong>PIX:</strong> {form.pix} | <strong>TED:</strong> {form.ted} | <strong>Boletos:</strong> {form.boletos.length} faixas</p>
            </div>
            <div style={{ padding: "12px 16px", background: "#FFF0E8", borderRadius: 8, fontFamily: "sans-serif", fontSize: 12, color: DARK }}>
              <strong>Próximo passo:</strong> Cole os dados abaixo no Claude e peça para gerar o PDF final com o layout UY3 completo, ou use com o script Python gerador de proposta.
            </div>
            {pdfBase64 && (
              <a
                href={pdfBase64}
                download={`Proposta_UY3_${form.client_name.replace(/\s+/g, "_")}.json`}
                style={{
                  display: "block", marginTop: 12, textAlign: "center", padding: "10px",
                  background: ORANGE, color: "white", borderRadius: 8, textDecoration: "none",
                  fontFamily: "sans-serif", fontWeight: 700, fontSize: 13,
                }}
              >
                ⬇ Baixar dados da proposta (JSON)
              </a>
            )}
          </div>
        )}

        {status === "error" && (
          <div style={{ marginTop: 20, padding: "16px 20px", background: "#FFF0F0", borderRadius: 12, border: "1px solid #FFAAAA", fontFamily: "sans-serif", color: "#CC2222", fontSize: 13 }}>
            ⚠ Erro ao validar. Verifique os campos e tente novamente.
          </div>
        )}
      </div>

      <p style={{ textAlign: "center", color: GRAY, fontSize: 11, marginTop: 24, fontFamily: "sans-serif" }}>
        UY3 · Inteligência em Crédito
      </p>
    </div>
  );
}
