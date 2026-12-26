export function tooltipPosition(a,b,w,h,placement='top'){
 const gap=9,pad=8
 const positions={top:[a.left+(a.width-b.width)/2,a.top-b.height-gap],bottom:[a.left+(a.width-b.width)/2,a.bottom+gap],left:[a.left-b.width-gap,a.top+(a.height-b.height)/2],right:[a.right+gap,a.top+(a.height-b.height)/2]}
 const opposite={top:'bottom',bottom:'top',left:'right',right:'left'}
 const fits=([x,y])=>placement==='top'||placement==='bottom'?y>=pad&&y+b.height<=h-pad:x>=pad&&x+b.width<=w-pad
 const preferred=positions[placement]??positions.top
 const [x,y]=fits(preferred)?preferred:positions[opposite[placement]]??preferred
 return {x:Math.max(pad,Math.min(x,w-b.width-pad)),y:Math.max(pad,Math.min(y,h-b.height-pad))}
}
