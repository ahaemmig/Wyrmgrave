/* The version of the game, and how to compare two of them. Do not edit the number here:
   "npm version" writes it (see README, "Release a new version"). */
const VERSION='2.2.0';
const isVersion=v=>typeof v==='string'&&/^\d{1,4}\.\d{1,4}\.\d{1,4}$/.test(v);
/* is version a newer than version b? */
function isNewer(a,b){const x=a.split('.').map(Number),y=b.split('.').map(Number);for(let i=0;i<3;i++)if(x[i]!==y[i])return x[i]>y[i];return false}
/* versions before 2.1.0 do not say which one they are */
const versionName=v=>isVersion(v)?`version ${v}`:'an older version';
if(typeof module!=='undefined')module.exports={VERSION,isVersion,isNewer,versionName};
