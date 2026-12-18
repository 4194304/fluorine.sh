function showDescription() {
  document.getElementById('description').style.display = 'block';
  document.getElementById('screenshots').style.display = 'none';
  document.getElementById('changelog').style.display = 'none';
  document.getElementById('versions').style.display = 'none'; 
  document.querySelectorAll('#modoptions p').forEach(p => p.classList.remove('selected'));
  document.querySelectorAll('#modoptions p')[0].classList.add('selected');
}
function showScreenshots() {
  document.getElementById('description').style.display = 'none';
  document.getElementById('screenshots').style.display = 'flex';
  document.getElementById('changelog').style.display = 'none';
  document.getElementById('versions').style.display = 'none'; 
  document.querySelectorAll('#modoptions p').forEach(p => p.classList.remove('selected'));
  document.querySelectorAll('#modoptions p')[1].classList.add('selected');
}
function showChangelog() {
  document.getElementById('description').style.display = 'none';
  document.getElementById('screenshots').style.display = 'none';
  document.getElementById('changelog').style.display = 'block';
  document.getElementById('versions').style.display = 'none'; 
  document.querySelectorAll('#modoptions p').forEach(p => p.classList.remove('selected'));
  document.querySelectorAll('#modoptions p')[2].classList.add('selected');
}
function showVersions() {
  document.getElementById('description').style.display = 'none';
  document.getElementById('screenshots').style.display = 'none';
  document.getElementById('changelog').style.display = 'none';
  document.getElementById('versions').style.display = 'block'; 
  document.querySelectorAll('#modoptions p').forEach(p => p.classList.remove('selected'));
  document.querySelectorAll('#modoptions p')[3].classList.add('selected');
}

function loadModInfo(modSlug) {
    const slug = modSlug.toUpperCase();
    const lowerIdentifier = modSlug.toLowerCase(); 
    console.log(`loading details for ${slug}`);

    fetch('/mods.txt')
        .then(response => {
            if (!response.ok) throw new Error(`what the fuck did you do (can't read the file)`);
            return response.text();
        })
        .then(fullText => {
            parseModHeader(fullText, lowerIdentifier);

            let startMarker = `MODINFO/${slug}`;
            let endMarker = `MODINFOE/${slug}`;

            let startIndex = fullText.indexOf(startMarker);
            let endIndex = fullText.indexOf(endMarker);

            if (startIndex === -1 || endIndex === -1 || endIndex < startIndex) {
                console.warn(`Warning: Mod slug '${slug}' not found. Falling back to NULLMOD section.`);
                startMarker = "MODINFO/NULLMOD";
                endMarker = "MODINFOE/NULLMOD";
                startIndex = fullText.indexOf(startMarker);
                endIndex = fullText.indexOf(endMarker);
                
                if (startIndex === -1 || endIndex === -1 || endIndex < startIndex) {
                    console.error("Error: Could not find the fallback NULLMOD section inside mods.txt.");
                    return;
                }
            }

            const modInfoBlock = fullText.substring(startIndex + startMarker.length, endIndex);

            parseDescription(modInfoBlock);
            parseScreenshots(modInfoBlock);
            parseChangelog(modInfoBlock);
            parseVersions(modInfoBlock);
            
            console.log("Parsing execution loop complete.");
        })
        .catch(error => console.error("Runtime error:", error));
}

function parseModHeader(fullText, lowerTargetName) {
    const headerContainer = document.getElementById("modheader-container");
    if (!headerContainer) {
        console.warn("Target placeholder #modheader-container was not found on this template page.");
        return;
    }

    const startList = fullText.indexOf("MODLIST");
    const endList = fullText.indexOf("MODLISTE");
    if (startList === -1 || endList === -1) return;

    const listText = fullText.substring(startList + 7, endList);
    const sections = listText.split(/\d+E\r?\n?/);

    let finalName = "Unknown Mod";
    let finalIcon = "assets/icon.png";

    sections.forEach(section => {
        const lines = section.split(/\r?\n/).map(l => l.trim()).filter(l => l !== "");
        if (lines.length < 8) return;

        const entryInternalName = lines[6].toLowerCase();
        if (entryInternalName === lowerTargetName) {
            finalName = lines[1];
            finalIcon = lines[7];
        }
    });

    const relativeIconPath = finalIcon.startsWith("/") ? finalIcon : "/" + finalIcon;

    const headerHTML = `
<div class="main" id="modheader">
	<div class="modtitle">
		<img width="64px" height="64px" src="${relativeIconPath}">
		<h1>${finalName}</h1>
	</div>
</div>
<div id="modoptions">
	<p><a onclick="showDescription()">Description</a></p>
	<p><a onclick="showScreenshots()">Screenshots</a></p>
	<p><a onclick="showChangelog()">Changelog</a></p>
	<p><a onclick="showVersions()">Versions</a></p>
</div>`;

    headerContainer.innerHTML = headerHTML;
}

function extractSubBlock(source, startMarker, endMarker) {
    const startIdx = source.indexOf(startMarker);
    const endIdx = source.indexOf(endMarker);
    if (startIdx === -1 || endIdx === -1) return null;
    return source.substring(startIdx + startMarker.length, endIdx).trim();
}

function parseDescription(source) {
    const raw = extractSubBlock(source, "DESCRIPTION", "DESCRIPTIONE");
    const container = document.getElementById("description");
    if (!raw || !container) return;

    const rawLines = raw.split(/\r?\n/).map(l => l.trim());
    let finalHTML = "";
    let insideList = false;

    for (let i = 0; i < rawLines.length; i++) {
        let line = rawLines[i];
        
        if (line === "") continue;
        
        const formatBold = (str) => {
            return str.replace(/\*\*(.*?)\*\*/g, '<b>$1</b>');
        };

        if (line.startsWith("# ")) {
            if (insideList) { finalHTML += "</ul>\n"; insideList = false; }
            finalHTML += `<h1>${line.substring(2)}</h1>\n`;
        } else if (line.startsWith("## ")) {
            if (insideList) { finalHTML += "</ul>\n"; insideList = false; }
            finalHTML += `<h2>${line.substring(3)}</h2>\n`;
        } 
        else if (line.startsWith("* ")) {
            if (!insideList) { finalHTML += "<ul>\n"; insideList = true; }
            
            let content = line.substring(2);
            content = formatBold(content);

            finalHTML += `<li>${content}</li>\n`;
        } 
        else {
            if (insideList) { finalHTML += "</ul>\n"; insideList = false; }
            
            let content = line;
            
            while (i + 1 < rawLines.length && 
                   rawLines[i + 1] !== "" && 
                   !rawLines[i + 1].startsWith("* ") && 
                   !rawLines[i + 1].startsWith("#")) {
                i++;
                content += " " + rawLines[i];
            }

            content = formatBold(content);
            finalHTML += `<p>${content}</p>\n`;
        }
    }

    if (insideList) finalHTML += "</ul>\n";
    container.innerHTML = finalHTML.trim();
    showDescription();
}

function parseScreenshots(source) {
    const raw = extractSubBlock(source, "SCREENSHOTS", "SCREENSHOTSE");
    const container = document.getElementById("screenshots");
    if (!raw || !container) return;

    const sections = raw.split(/\d+E\r?\n?/);
    let finalHTML = "";

    sections.forEach(section => {
        let lines = section.split(/\r?\n/).map(l => l.trim()).filter(l => l !== "");
        if (lines.length === 0) return;

        if (!isNaN(lines[0])) {
            lines.shift();
        }

        if (lines.length < 2) return; 

        const IMAGE_URL   = lines[0];
        const IMAGE_TITLE = lines[1];
        const IMAGE_DESC  = lines[2];

        const hasDesc = IMAGE_DESC && IMAGE_DESC !== "-";
        const descHTML = hasDesc ? `<p>${IMAGE_DESC}</p>` : "";

        finalHTML += `<div class="screenshot">
<img src="${IMAGE_URL}" width="500px" height="281px">
<b>${IMAGE_TITLE}</b>
${descHTML}
</div>\n`;
    });

    container.innerHTML = finalHTML.trim();
}


function parseChangelog(source) {
    const raw = extractSubBlock(source, "CHANGELOG", "CHANGELOGE");
    const container = document.getElementById("changelog");
    if (!raw || !container) return;

    const lines = raw.split(/\r?\n/).map(l => l.trim()).filter(l => l !== "").reverse();
    let finalHTML = "";
    
    lines.forEach(line => {
        finalHTML += `<p>${line}</p>\n`;
    });

    container.innerHTML = finalHTML.trim();
}

function parseVersions(source) {
    const raw = extractSubBlock(source, "VERSIONS", "VERSIONSE");
    const container = document.getElementById("versions");
    if (!raw || !container) return;

    const sections = raw.split(/\d+E\r?\n?/).reverse();
    
    let tableHTML = ` <table>
 <tr>
 <th>Version</th>
 <th>Game version</th>
 <th>Loader</th>
 <th>Date published</th>
 <th> </th>
 </tr>\n`;

    sections.forEach(section => {
        let lines = section.split(/\r?\n/).map(l => l.trim()).filter(l => l !== "");
        if (lines.length === 0) return;
        
        if (!isNaN(lines[0])) {
            lines.shift();
        }

        if (lines.length < 6) return; 

        const MOD_VERSION   = lines[0];
        const GAME_VERSION  = lines[1];
        const INTERNAL_LDR  = lines[2];
        const EXTERNAL_LDR  = lines[3];
        const RELEASE_DATE  = lines[4];
        const FILE_LINK     = lines[5];

        tableHTML += ` <tr>
 <td>${MOD_VERSION}</td>
 <td>${GAME_VERSION}</td>
 <td>${EXTERNAL_LDR}</td>
 <td>${RELEASE_DATE}</td>
 <td><a href="${FILE_LINK}">Download</a></td>
 </tr>\n`;
    });

    tableHTML += `</table>`;
    container.innerHTML = tableHTML;
}
