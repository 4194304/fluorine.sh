const container = document.getElementById('realtop');
const currentPage = window.location.href;
let nearEndOfURL = currentPage.lastIndexOf("/");
let endOfURL = currentPage.lastIndexOf(".");
let pageString = null;
if (endOfURL <= nearEndOfURL) {
	pageString = currentPage.substring(nearEndOfURL+1);
} else {
	pageString = currentPage.substring(nearEndOfURL+1, endOfURL);
}
console.log(pageString);
container.innerHTML = `
			<div id="skeletorssite">
				<img src="/assets/icon.png" width="40px" height="40px">
				<b class="name">Skeletor's Site</b>
			</div>
			<div id="labels">
				<a href="/index.html">Main</a>
				<a href="/minecraft.html">Minecraft</a>
				<a href="/fluorine.html">Fluorine</a>
				<a href="https://mojaveforever.fluorine.sh">Mojave Forever</a>
				<a href="/wallpapers.html">Wallpapers</a>
			</div>
			<img id="specialmenu" onclick="swapstyles()" src="/assets/menu.png" width="26px" height="26px">
`;
const skeletorssite = document.getElementById('skeletorssite');
if (pageString.indexOf("fluorine") != -1) {
	skeletorssite.innerHTML = 	`
	<div id="skeletorssite">
				<img src="/assets/fluorine.png" width="40px" height="40px">
				<b class="name">Fluorine Desktop</b>
	</div>
	`;
} else {
}

const links = container.querySelectorAll('#labels a');
links.forEach(link => {
	const hrefText = link.getAttribute('href'); 
	if (hrefText && hrefText.includes(pageString)) {
		link.id = 'selected';
	}
});