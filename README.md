# Apps

Aplicativos de celular publicados no GitHub Pages: https://pablodetoni.github.io/apps/

- `ficha/`: Ficha de Serviço iMeta, pronta para uso
- `codigo/ficha/`: código dela

## Atualizar a ficha

    cd codigo/ficha
    npm install
    npm run build

Depois troque o conteúdo de `ficha/` pelo da pasta `public/` gerada e envie para o GitHub.

## App novo

Crie uma pasta com o app e copie a linha de exemplo em `index.html`. Todos os apps dividem o mesmo endereço,
então dê nomes próprios ao banco de dados, ao cache e às chaves do localStorage (a ficha usa `ficha`).
