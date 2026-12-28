# Inventário de Computadores — Suporte de TI

![Tela do projeto](print-tela.png)

![Tela do projeto](docs/screenshot.svg)

Sistema web de inventário de equipamentos de TI, feito como projeto de estudo e portfólio de suporte técnico. Ele controla cada computador da empresa: patrimônio, usuário responsável, setor, status e garantia — do jeito que uma equipe de suporte organiza o parque de máquinas.

**Demonstração:** https://josefirmino6637-bit.github.io/inventario-computadores/

## Funcionalidades

- **Painel de resumo:** total de equipamentos, em uso, disponíveis e em manutenção.
- **Cadastro completo:** tipo (desktop, notebook, monitor, impressora, outro), marca/modelo, patrimônio, número de série, usuário responsável, setor, status (em uso, disponível, manutenção, emprestado) e data de garantia. Patrimônio duplicado é bloqueado.
- **Busca e filtros:** por texto livre, status e setor.
- **Editar e excluir** equipamentos, com confirmação antes de excluir.
- **Alerta de garantia:** equipamentos com garantia vencida ou vencendo em até 30 dias ganham aviso no topo da tela e selo no cartão.
- **Exportar planilha (CSV)** no formato do Excel brasileiro (separador `;`, acentos corretos).
- **Dados de exemplo** fictícios, com botão para restaurar.
- Visual responsivo (funciona no celular) e acessibilidade básica com labels nos campos.

## Tecnologias

- HTML, CSS e JavaScript puro (sem bibliotecas)
- `localStorage` do navegador para guardar os dados
- GitHub Pages para publicação

## Como usar

1. Abra a demonstração (link acima) ou o arquivo `index.html` no navegador.
2. Cadastre um equipamento no formulário ou explore os dados de exemplo.
3. Use a busca e os filtros para encontrar máquinas por patrimônio, usuário ou setor.
4. Acompanhe o painel e o alerta de garantia; exporte a planilha quando precisar.

## Limitação conhecida

Os dados ficam no `localStorage` do navegador: funcionam no mesmo aparelho, mas não são compartilhados entre computadores nem têm login. O próximo passo seria ligar o sistema a um banco de dados de verdade (como fiz no meu projeto de controle de estoque com Firebase), com autenticação de operadores.
