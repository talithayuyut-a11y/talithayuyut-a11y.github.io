# Runs inside build56.py. Scenery voxels: colour maps had empty cells stored as pure black, drawn as black faces.
sub('const GEO={};\n', '''const GEO={};
function patchVox56(F,B,lo,hi,W,H){ // Borrow the opposite face first, then the nearest painted neighbour.
 const empty=(A,i)=>!(A[i*3]|A[i*3+1]|A[i*3+2]),copy=(A,i,S,j)=>{A[i*3]=S[j*3];A[i*3+1]=S[j*3+1];A[i*3+2]=S[j*3+2]};let fixed=0;
 for(let i=0;i<W*H;i++)if(hi[i]>lo[i]){const f=empty(F,i),b=empty(B,i);if(f&&!b){copy(F,i,B,i);fixed++}else if(b&&!f){copy(B,i,F,i);fixed++}}
 for(let pass=0;pass<W;pass++){const todo=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(hi[i]<=lo[i]||!empty(F,i))continue;
   for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]]){const X=x+dx,Y=y+dy,j=Y*W+X;if(X>=0&&X<W&&Y>=0&&Y<H&&hi[j]>lo[j]&&!empty(F,j)){todo.push([i,j]);break}}}
  if(!todo.length)break;for(const [i,j] of todo){copy(F,i,F,j);copy(B,i,B,j);fixed++}}
 return fixed
}
''')
sub("const vil=id.startsWith('v_'),hero=HIDS.includes(id)||vil,split=", "const vil=id.startsWith('v_'),hero=HIDS.includes(id)||vil;if(!hero&&PSZ[id])patchVox56(F,B,lo,hi,W,H);const split=")
