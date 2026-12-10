# Vitrine: mapa dos wallpapers

Os PNGs originais de `public/HYPHEN VITRINE/` foram movidos e renomeados para `public/vitrine/full/<id>.png`.
O catálogo com fundo, cor, edição e formato de cada id fica em `content/vitrine.ts`.

Para adicionar um wallpaper: coloque o PNG em `public/vitrine/full/<id>.png`, adicione a entrada em `content/vitrine.ts` e rode `npm run vitrine:assets`, que gera o preview WebP e os dados de cada arquivo.

A Edição Especial é paga e feita sob encomenda: os 4 wallpapers `especial-*` são só exemplos, sem download. Os originais ficam em `assets/vitrine/especial/`, fora de `public/`, para não serem servidos; o site mostra apenas os previews WebP. O script lê as duas pastas. O valor, os textos e o número do WhatsApp para pedidos ficam em `vitrineContent.especial` (`content/vitrine.ts`).

| Origem (`public/HYPHEN VITRINE/`) | Destino (`public/vitrine/full/`) |
| --- | --- |
| `HAVE TECH/ROXO.png` | `pc-have-tech-roxo.png` |
| `HAVE TECH/ROSA.png` | `pc-have-tech-rosa.png` |
| `HAVE TECH/VERMELHO.png` | `pc-have-tech-vermelho.png` |
| `HAVE TECH/LARANJA.png` | `pc-have-tech-laranja.png` |
| `HAVE TECH/AMARELO.png` | `pc-have-tech-amarelo.png` |
| `HAVE TECH/VERDE.png` | `pc-have-tech-verde.png` |
| `HAVE TECH/AZUL AGUA.png` | `pc-have-tech-agua.png` |
| `LAGO TECH/ROXO.png` | `pc-lago-tech-roxo.png` |
| `LAGO TECH/ROSA.png` | `pc-lago-tech-rosa.png` |
| `LAGO TECH/VERMELHO.png` | `pc-lago-tech-vermelho.png` |
| `LAGO TECH/LARANJA.png` | `pc-lago-tech-laranja.png` |
| `LAGO TECH/AMARELO.png` | `pc-lago-tech-amarelo.png` |
| `LAGO TECH/VERDE.png` | `pc-lago-tech-verde.png` |
| `LAGO TECH/VERDE AGUA.png` | `pc-lago-tech-agua.png` |
| `PLANET HAVE/ROXO.png` | `pc-planet-have-roxo.png` |
| `PLANET HAVE/ROSA.png` | `pc-planet-have-rosa.png` |
| `PLANET HAVE/VERMELHO.png` | `pc-planet-have-vermelho.png` |
| `PLANET HAVE/LARANJA.png` | `pc-planet-have-laranja.png` |
| `PLANET HAVE/AMARELO.png` | `pc-planet-have-amarelo.png` |
| `PLANET HAVE/VERDE.png` | `pc-planet-have-verde.png` |
| `PLANET HAVE/AZUL AGUA.png` | `pc-planet-have-agua.png` |
| `VIDROS IOS/ROXO.png` | `pc-vidros-ios-roxo.png` |
| `VIDROS IOS/ROSA.png` | `pc-vidros-ios-rosa.png` |
| `VIDROS IOS/VERMELHO.png` | `pc-vidros-ios-vermelho.png` |
| `VIDROS IOS/LARANJA.png` | `pc-vidros-ios-laranja.png` |
| `VIDROS IOS/AMARELO.png` | `pc-vidros-ios-amarelo.png` |
| `VIDROS IOS/VERDE.png` | `pc-vidros-ios-verde.png` |
| `VIDROS IOS/AZUL AGUA.png` | `pc-vidros-ios-agua.png` |
| `AZUL HYPHEN/WPP PC PADRÃO/DARK/Frame 1.png` | `pc-have-tech-azul.png` |
| `AZUL HYPHEN/WPP PC PADRÃO/DARK/Frame 2.png` | `pc-vidros-ios-azul.png` |
| `AZUL HYPHEN/WPP PC PADRÃO/DARK/Frame 3.png` | `pc-lago-tech-azul.png` |
| `AZUL HYPHEN/WPP PC PADRÃO/DARK/Frame 4.png` | `pc-planet-have-azul.png` |
| `AZUL HYPHEN C/WPP PC PADRÃO/DARK/HAVE TECH.png` | `pc-have-tech-azul-assinatura.png` |
| `AZUL HYPHEN C/WPP PC PADRÃO/DARK/LAGO TECH.png` | `pc-lago-tech-azul-assinatura.png` |
| `AZUL HYPHEN C/WPP PC PADRÃO/DARK/PLANET HAVE.png` | `pc-planet-have-azul-assinatura.png` |
| `AZUL HYPHEN C/WPP PC PADRÃO/DARK/VIDROS IOS.png` | `pc-vidros-ios-azul-assinatura.png` |
| `DARK HYPHEN/WPP PC PADRÃO/DARK/Frame 6.png` | `pc-vidros-ios-dark.png` |
| `DARK HYPHEN/WPP PC PADRÃO/DARK/Frame 7.png` | `pc-lago-tech-dark.png` |
| `DARK HYPHEN C/WPP PC PADRÃO/DARK/Frame 12.png` | `pc-have-tech-dark-assinatura.png` |
| `DARK HYPHEN C/WPP PC PADRÃO/DARK/Frame 13.png` | `pc-vidros-ios-dark-assinatura.png` |
| `DARK HYPHEN C/WPP PC PADRÃO/DARK/Frame 14.png` | `pc-lago-tech-dark-assinatura.png` |
| `DARK HYPHEN C/WPP PC PADRÃO/DARK/Frame 15.png` | `pc-planet-have-dark-assinatura.png` |
| `LIGHT HYPHEN/WPP PC PADRÃO/DARK/Group 47.png` | `pc-have-tech-light.png` |
| `LIGHT HYPHEN/WPP PC PADRÃO/DARK/Group 48.png` | `pc-vidros-ios-light.png` |
| `LIGHT HYPHEN/WPP PC PADRÃO/DARK/Group 49.png` | `pc-lago-tech-light.png` |
| `LIGHT HYPHEN/WPP PC PADRÃO/DARK/Group 50.png` | `pc-planet-have-light.png` |
| `LIGHT HYPHEN C/WPP PC PADRÃO/DARK/Group 43.png` | `pc-vidros-ios-light-assinatura.png` |
| `LIGHT HYPHEN C/WPP PC PADRÃO/DARK/Group 44.png` | `pc-lago-tech-light-assinatura.png` |
| `LIGHT HYPHEN C/WPP PC PADRÃO/DARK/Group 45.png` | `pc-planet-have-light-assinatura.png` |
| `LIGHT HYPHEN C/WPP PC PADRÃO/DARK/Group 46.png` | `pc-have-tech-light-assinatura.png` |
| `CLL HYPHEN/Group 54.png` | `cel-vidros-ios-dark.png` |
| `CLL HYPHEN/Group 57.png` | `cel-vidros-ios-azul.png` |
| `CLL HYPHEN/Group 60.png` | `cel-vidros-ios-light.png` |
| `CLL HYPHEN/Group 55.png` | `cel-cristal-dark.png` |
| `CLL HYPHEN/Group 56.png` | `cel-cristal-azul.png` |
| `CLL HYPHEN/Group 61.png` | `cel-cristal-light.png` |
| `CLL HYPHEN/Group 59.png` | `cel-seda-dark.png` |
| `CLL HYPHEN/Group 58.png` | `cel-seda-azul.png` |
| `CLL HYPHEN/Group 53.png` | `cel-seda-light.png` |
| `PERSONALIZADO/Group 62.png` | `especial-cel-lilas.png` (em `assets/vitrine/especial/`) |
| `PERSONALIZADO/Group 63.png` | `especial-cel-lilas-noturno.png` (em `assets/vitrine/especial/`) |
| `PERSONALIZADO/Group 64.png` | `especial-pc-lilas.png` (em `assets/vitrine/especial/`) |
| `PERSONALIZADO/Group 65.png` | `especial-pc-lilas-noturno.png` (em `assets/vitrine/especial/`) |
