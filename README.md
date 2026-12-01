# Casa Viva

Viva numa casa em 3D no navegador. As necessidades e o humor mudam com o tempo. Uma foto da casa vira cômodos, paredes e móveis. Dá para caminhar pela casa, mobiliar e exportar a planta.

**Jogar:** https://calsed.github.io/casa-viva/

## Como jogar

1. Abra o site. O painel **Casa Viva** fica no canto da tela.
2. A fome, a energia, a higiene, o social, a diversão e a bexiga descem sozinhos. O humor é a média delas.
3. Envie uma foto JPEG, PNG ou WebP e escolha **Gerar cômodos**.
4. Com uma chave da xAI guardada neste navegador, a foto segue para `https://api.x.ai/v1/chat/completions`. Sem chave, um modelo local monta a planta. A mesma foto produz sempre a mesma planta local.
5. Com os cômodos prontos, use Comer, Dormir, Tomar banho, Conversar, Jogar e Usar o banheiro. Cada ação pede o cômodo correspondente.

A chave fica só no `localStorage` (`casa-viva-xai-key`). Ela não entra no código. Para apagá-la, limpe o campo e guarde de novo.

O editor em si fala vários idiomas e abre na língua do navegador. Na primeira visita, a Casa Viva pede português. Dá para trocar em Opções de vista.

## Desenvolvimento

Requer Node.js 22.22.2 ou mais novo.

```bash
npm ci
npm run dev
npm test
GITHUB_PAGES=true BASE_PATH=/casa-viva npm run build
```

O build estático sai em `out/`. O workflow `.github/workflows/pages.yml` publica essa pasta no GitHub Pages.

## Créditos

O editor 3D é o [Three.js Sims-like House Builder](https://github.com/ch-bas/threejs-sims-house-builder) de Bassem Chagra (MIT). Veja [CREDITS.md](CREDITS.md).

## Licença

[MIT](LICENSE).
