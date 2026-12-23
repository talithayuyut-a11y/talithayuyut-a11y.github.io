 // Lapels, shoulder studs and gem settings differ by hero, in the portrait and in battle.
 for(let s of sides){
  const j=idx%5;
  part(main,s*.307,1.053,.345,.246,.388,.051,s*(.08+j*.09));
  part(edge,s*.305,.83,.403,.223,.051,.073,s*(.08+j*.097));
  for(let l=0;l<1+idx%3;l++)part(l?edge:stone,s*(.488+.099*l),1.291+.047*l,.396,.102,.16+j*.029,.096,-s*(.17+j*.097),1,s<0?'shA':'shB');
 }
