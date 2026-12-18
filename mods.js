document.addEventListener('DOMContentLoaded', () => {
    loadModData();
});

function loadModData() {
    fetch('mods.txt')
        .then(response => {
            if (!response.ok) {
                throw new Error(`can't find mods.txt`);
            }
            return response.text();
        })
        .then(fullText => {
            const startMarker = "MODLIST";
            const endMarker = "MODLISTE";

            const startIndex = fullText.indexOf(startMarker);
            const endIndex = fullText.indexOf(endMarker);

            if (startIndex === -1 || endIndex === -1 || endIndex < startIndex) {
                console.error("you fucked up the entire MODLIST section");
                return;
            }
            const modlistSectionText = fullText.substring(startIndex + startMarker.length, endIndex);
            const sections = modlistSectionText.split(/\d+E\r?\n?/);
            const container = document.getElementById('mccards')

            if (!container) {
                console.error("did you actually create a container");
                return;
            }

            console.log(`found ${sections.length-1} entries`);

            sections.forEach((section, index) => {
                const lines = section.split(/\r?\n/).map(line => line.trim()).filter(line => line !== "");
                
                if (lines.length === 0) return;

                if (lines.length < 8) {
                    console.warn(`you forgot something because there should be ${index} lines but there are ${lines.length}, the lines:`, lines);
                    return;
                }

                const NUMBER = lines[0];
                const NAME = lines[1];
                const DESCRIPTION = lines[2];
                const VERSION = lines[3];
                const INTERNALLOADER = lines[4];
                const LOADER = lines[5];
                const INTERNALNAME = lines[6];
                const ICON = lines[7];

                console.log(`loaded ${NUMBER} - ${NAME}`);

                const cardHTML = `
<div class="card">
	<div class="row">
		<img src="${ICON}" width="40px" height="40px">
		<p class="modlabel">${NAME}</p>
		<div class="cardinfo">
			<p class="${INTERNALLOADER}">${LOADER}</p>
			<p class="versionslabel">${VERSION}</p>
		</div>
	</div>
	<div class="row">
		<p class="summary">${DESCRIPTION}</p>
		<button class="infobutton"><a href="mods/${INTERNALNAME}.html">Information</a></button>
	</div>
</div>`;

                container.insertAdjacentHTML('beforeend', cardHTML);
            });
        })
        .catch(error => {
            console.error('something bad happened:', error);
        });
}
