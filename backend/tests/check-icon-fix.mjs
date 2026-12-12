import assert from 'node:assert/strict'
import { classifyModule, isCategoryMiss } from '../src/services/moduleClassificationService.js'
import { normalizeForMatching } from '../src/utils/subjectWordMatcher.js'
const expected = [
  ['Sportgerätetechnik','Cog'],['Windenergieanlagentechnik','Sun'],['Bauwerksdiagnostik','HardHat'],
  ['Psicología del deporte','GraduationCap'],['Ingeniería deportiva','GraduationCap'],
  ['Ingénierie des matériaux','GraduationCap'],['Diritto commerciale','GraduationCap'],
  ['Statistik','ProgressBars'],['Medizin','Stethoscope'],['Jura','Scale'],['Biostatistik','ProgressBars'],
  ['Controlling','Receipt'],['Design Thinking','Palette'],['Analysis','Sigma'],
]
for (const [name, icon] of expected) assert.equal(classifyModule({ name }).icon, icon, name)
for (const name of ['الرياضيات','物理学','日本語','Математика','हिन्दी']) assert.equal(normalizeForMatching(name), name.toLowerCase().normalize('NFC'))
assert.equal(isCategoryMiss(classifyModule({name:'Sportgerätetechnik'})), true)
assert.equal(classifyModule({name:'Sportgerätetechnik'},{entries:{sportgeraetetechnik:{subfieldId:2210,fieldId:22}},overrides:{}}).subjectCategory,2210)
console.log(`${expected.length+7} direkte Regressionstests bestanden.`)
