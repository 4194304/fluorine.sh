function swapstyles() {
	const styleelement = document.querySelector('#menucss');
	if (!styleelement) {
		const css = `
		.top {
			background-color:rgba(0,0,0,0.5);
			height:100%;
			display:block;
			justify-content:center;
			font-size:20px;
			transition:400ms;
		}
		.top #labels {
			display:flex;
			flex-direction:column;
			justify-content:center;
		}
		.top #labels * {
				border-top:1px solid rgba(255, 255, 255, 0.2);
				border-bottom:1px solid rgba(255, 255, 255, 0.2);
				background-color: rgba(0, 0, 0, 0.2);
				margin-top:12px;
				margin-bottom:12px;
		}
		#skeletorssite {
			margin-top:5px;
			overflow:hidden;
		}
		#skeletorssite:not(#specialmenu) {
			transition:200ms;
		}
		#specialmenu {
			position:fixed;
			left:calc(100% - 66px);
			bottom:calc(100% - 64px);
			transition: none !important;
		}
		#specialmenu img {
			max-width:22px;
			max-height:22px;
		}
		@media screen and (min-width: 1000px) { 
			#specialmenu {
				display: block;
			}
		}
		`;
		
		const stylesheet = document.createElement('style');
		stylesheet.id = 'menucss';
		stylesheet.textContent = css;
		document.head.appendChild(stylesheet);
	} else {
		const top = document.querySelector('.top');
		setTimeout(() => {
			top.style.height = '50px';
			setTimeout(() => {
				styleelement.remove();
				top.style.removeProperty('height');
				return;
			}, 400);
		}, 1);
	}
}
