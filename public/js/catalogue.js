// Search and filter the complete list, then show it eight cards at a time.
const grid = byId('catalogueGrid');
const search = byId('find');
const order = byId('order');
const colour = byId('colour');
const lengthFilter = byId('lengthFilter');
const reset = byId('reset');
const more = byId('more');
const textures = document.querySelectorAll('#textures button');
const pageSize = 8;
let texture = 'All';
let matches = [];

// Read each option from the same products used to make the cards.
// Like a course code, a colour or length should appear only once.
const colours = [];
const lengths = [];
wigs.forEach(wig => {
    if (!colours.includes(wig.colour)) colours.push(wig.colour);
    if (!lengths.includes(wig.inches)) lengths.push(wig.inches);
});

function addOption(menu, value, label) {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = label;
    menu.appendChild(option);
}

colours.sort();
lengths.sort((a, b) => a - b);
colours.forEach(name => addOption(colour, name, name));
lengths.forEach(inches => addOption(lengthFilter, inches, inches + ' inches'));

function applyFilters() {
    const term = search.value.trim().toLowerCase();
    matches = wigs.filter(wig => {
        const words = wig.name + ' ' + wig.texture + ' ' + description(wig);
        const textureMatches = texture === 'All' || wig.texture === texture;
        const colourMatches = colour.value === '' || wig.colour === colour.value;
        // A select returns text, while the product stores inches as a number.
        const lengthMatches = lengthFilter.value === '' || wig.inches === Number(lengthFilter.value);
        return textureMatches && colourMatches && lengthMatches && words.toLowerCase().includes(term);
    });

    // filter() returned a new array, so sorting it leaves the original order alone.
    if (order.value === 'low') matches.sort((a, b) => a.price - b.price);
    if (order.value === 'high') matches.sort((a, b) => b.price - a.price);
    if (order.value === 'featured') {
        matches.sort((a, b) => Number(featuredIds.includes(b.id)) - Number(featuredIds.includes(a.id)));
    }

    reset.hidden = !term && texture === 'All' && !colour.value && !lengthFilter.value && order.value === 'featured';
    grid.innerHTML = '';
    byId('empty').hidden = matches.length !== 0;
    showNextBatch();
}

function showNextBatch() {
    const start = grid.children.length;
    const batch = matches.slice(start, start + pageSize);
    const html = batch.map(wig => productCard(wig, true)).join('');
    grid.insertAdjacentHTML('beforeend', html);
    const shown = grid.children.length;
    more.hidden = shown >= matches.length;
    const label = matches.length === 1 ? 'wig' : 'wigs';
    byId('count').textContent = more.hidden ? matches.length + ' ' + label
        : shown + ' of ' + matches.length + ' wigs';
    watchReveals();
    if (start > 0 && batch.length) grid.children[start].querySelector('button').focus();
}

function selectTexture(name) {
    texture = name;
    textures.forEach(button => button.setAttribute('aria-pressed', button.textContent === name));
    applyFilters();
}

textures.forEach(button => {
    button.onclick = () => selectTexture(button.textContent);
});
search.oninput = applyFilters;
colour.onchange = applyFilters;
lengthFilter.onchange = applyFilters;
order.onchange = applyFilters;
more.onclick = showNextBatch;
reset.onclick = function () {
    colour.value = '';
    lengthFilter.value = '';
    search.value = '';
    order.value = 'featured';
    selectTexture('All');
    search.focus();
};

applyFilters();
