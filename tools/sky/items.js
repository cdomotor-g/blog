// Code on show: real lines from each project's public repo, wrapped to fit. The homeschool app's and
// The Droggies' repos are private, so those lines were written for this site.
// Where each project sits on the home page, as [column, row]. wide: 5 across. tall (phones): 2 across.
export const PLACE={
 wide:{game1:[0,0],homeschool:[0,1],'ring-jet':[1,0],'gear-clock':[1,1],droggies:[2,0],'claude-meter':[2,1],'flood-net':[3,0],'station-planner':[3,1],'flood-radio':[4,0],'pi-receiver':[4,1]},
 tall:{game1:[0,0],homeschool:[1,0],'ring-jet':[0,1],'gear-clock':[1,1],droggies:[0,2],'claude-meter':[1,2],'station-planner':[0,3],'flood-net':[1,3],'pi-receiver':[0,4],'flood-radio':[1,4]},
 up:['station-planner','flood-net']}; // on a phone, these have their name above
export const ITEMS=[
{id:'game1',models:['airship','lighthouse','ship'],view:{airship:[.9,.16,1.0,0],lighthouse:[.5,.2,1.06,0],ship:[.8,.2,1.12,0]},spin:'turn',code:
`if (s.togo < 60) {
  if (off > 0.9)
    return 'turnMast';
  return 'approach';
}
if (Math.abs(s.stray)
    > 0.02)
  return 'stray';
if (s.blown)
  return 'blown';
if (s.engine < 0.05
    && !s.row)
  return 'engine';`},
{id:'homeschool',models:['homeschool'],view:{homeschool:[-.42,.12,1.12,0]},spin:'swing',amp:.4,code:
`const book = [];
function found(what,
    where) {
  const page = {
    what, where,
    when: new Date(),
    kept: false };
  book.push(page);
  return page;
}
// a parent says yes
function keep(page) {
  page.kept = true;
  return book.filter(
    p => p.kept);
}`},
{id:'ring-jet',models:['ring-jet'],view:{'ring-jet':[-1.02,.15,1.1,-.02]},spin:'swing',amp:.38,steps:['Cutaway','Solid','Water'],code:
`def smooth(x0,r0,x1,r1,
    n=24):
  t=np.linspace(0,1,n);
  return np.c_[
    x0+(x1-x0)*t,
    r0+(r1-r0)
     *(3*t**2-2*t**3)]
def ell(xc,rc,a,b,
    t0,t1,n=20):
  t=np.radians(
    np.linspace(t0,t1,n));
  return np.c_[
    xc+a*np.cos(t),
    rc+b*np.sin(t)]`},
{id:'droggies',models:['droggies'],view:{droggies:[-.3,.3,1.12,0]},spin:'swing',amp:.55,code:
`let light = 'green';
function help(deed) {
  if (deed === 'poke it')
    light = 'grey';
  return light;
}
async function ep1() {
  await boil('billy');
  // ninety seconds...
  help('poke it');
  if (light !== 'green')
    smoke.escape();
  return 'a long day';
}`},
{id:'claude-meter',models:['claude-meter'],view:{'claude-meter':[-.3,.08,1.1,0]},spin:'swing',amp:.4,code:
`// +ve = using it
// faster than time
const delta =
  used - elapsedPct;
let status;
if (used >= 100)
  status = "out";
else if (delta
    > ON_PACE_BAND)
  status = "over";
else if (delta
    < -ON_PACE_BAND)
  status = "under";
else status = "on";`},
{id:'flood-net',models:['logo'],view:{logo:[0,.02,1,0]},spin:'coin',code:
`function horizonKm(hM,
    k = K_FACTOR) {
  return Math.sqrt(2 * k
    * R_EARTH_KM
    * Math.max(hM, 0)
    / 1000);
}
function earthBulgeM(
    d1Km, d2Km,
    k = K_FACTOR) {
  return d1Km * d2Km
    / (2 * k * R_EARTH_KM)
    * 1000;
}`},
{id:'flood-radio',models:['flood-radio'],view:{'flood-radio':[-.3,.12,1.06,0]},spin:'swing',amp:.8,code:
`function crc16(bytes,
    crc = 0) {
  for (let i = 0;
      i < bytes.length;
      i++) {
    crc ^= bytes[i] << 8;
    for (let bit = 0;
        bit < 8; bit++)
      crc = (crc & 0x8000)
        ? ((crc << 1)
          ^ 0x1021)
        : (crc << 1);
    crc &= 0xffff;
  }
  return crc;
}`},
{id:'station-planner',models:['station-planner'],view:{'station-planner':[-.42,.12,1.06,0]},spin:'swing',amp:.45,code:
`if (bat && bat.hw
    && bat.hw.ah) {
  const v =
    bat.hw.v || 12;
  const needAh =
    whDay * days
    / (v * dod * 0.85);
  const auto =
    Math.max(1,
    Math.ceil(needAh
      / bat.hw.ah
      - 1e-9));`},
{id:'pi-receiver',fit:.72,models:['pi-receiver'],view:{'pi-receiver':[.5,.62,1.22,0]},spin:'swing',amp:.7,code:
`const w = [0, 0, 0, 0];
for (let k = 0;
    k < 4; k++) {
  let b = 0;
  for (let j = 0;
      j < 8; j++)
    if (bits[p + k*10
        + 1 + j])
      b |= 1 << j;
  w[k] = b;
}
return w;`},
{id:'gear-clock',models:['gear-clock'],view:{'gear-clock':[.38,.08,1.02,0]},spin:'swing',amp:.3,code:
`function mesh(thA,phi,
    nA,nB){
  return phi+Math.PI
    -Math.PI/nB
    +(phi-thA)*nA/nB}
function angles(t){
  S.th=TAU*t/60;
  swG.th=S.th;
  const phi=swG.phi;
  mp.a.th=mp.th;`}];
// Flood-Net's own loading animation (MegaNet app.js, percent of the round icon)
export const NODES=[[77.1,14.4,4.7],[57.4,17.0,2.7],[67.6,26.6,3.7],[92.0,32.4,6.1],[75.1,42.4,5.9],[61.5,42.9,2.7],[97.9,46.0,2.7],[85.7,54.0,2.7],[71.2,61.0,2.7],[92.8,63.4,5.9],[82.4,75.4,3.7],[68.8,81.5,2.8]];
export const LINKS=[[0,1],[0,2],[1,2],[2,5],[2,4],[4,5],[3,4],[3,6],[3,7],[4,7],[4,8],[7,8],[7,9],[8,9],[6,9],[8,10],[9,10],[10,11,74.9,76.9],[0,3,86.1,22.1]];
