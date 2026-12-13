// ใส่ชิ้นส่วนตัวละครลงใน root (ใช้ทั้ง quiz.html และ index.html); ท่าทางคุมด้วย root.dataset.state
function heroRig(root){
  root.classList.add('hero');
  root.setAttribute('aria-hidden','true');
  root.dataset.state='idle';
  root.innerHTML='<span class="face"><span class="rig"><span class="torso"></span></span></span>';
  const rig=root.querySelector('.rig'), torso=root.querySelector('.torso');
  for(const name of ['leg-right','leg-left','arm-right','body','arm-left','head']){
    const img=new Image();
    img.alt=''; img.src='assets/hero/'+name+'.png';
    const layer=document.createElement('span');
    layer.className=name; layer.append(img);
    if(name.startsWith('leg'))rig.insertBefore(layer,torso);
    else torso.append(layer);
  }
  return root;
}
function mountHero(board,start){
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const root=document.createElement('span');
  root.className='walker';
  heroRig(root);
  board.append(root);
  let current=start;
  function position(i){
    const cell=board.children[i];
    return {left:cell.offsetLeft+cell.offsetWidth/2+'px',top:cell.offsetTop+cell.offsetHeight*.94+'px'};
  }
  function place(){Object.assign(root.style,position(current))}
  place();
  const observer=new ResizeObserver(place);
  observer.observe(board);
  root.dataset.state='idle';
  async function play(frames,ms){
    const anim=root.animate(frames,{duration:ms,easing:'ease-in-out'});
    await anim.finished.catch(()=>{});
  }
  return {
    remove(){observer.disconnect();root.remove()},
    jump(i){current=i;root.dataset.state='idle';place()},
    async react(ok){
      root.dataset.state=ok?'correct':'wrong';
      await play(reduced.matches?[{opacity:1},{opacity:.4},{opacity:1}]:[{opacity:1},{opacity:1}],reduced.matches?180:800);
      root.dataset.state='idle';
    },
    async move(i){
      const a=position(current),b=position(i);
      if(a.left!==b.left)root.style.setProperty('--dir',parseFloat(b.left)>parseFloat(a.left)?1:-1);
      root.dataset.state='walk';
      if(reduced.matches){
        await play([{opacity:1},{opacity:0}],90);
        current=i;place();
        await play([{opacity:0},{opacity:1}],90);
      }else{
        await play([a,b],600);
        current=i;place();
      }
      root.dataset.state='idle';
    }
  };
}
