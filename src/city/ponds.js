// Inland water · Manhattan. Eight permanent pools use the same NYC Hydrography
// pjs3-c3z5 outlines (.125 m simplification) as the 160 m ground survey.
// Decimetre-scale clipping isn't enough for footpaths, so the coordinates
// below are delta-coded at one centimetre, with island rings preserved.
;(()=>{
 const basins=[
 ['The Pond',-809,-5435,'8ABOHyAGcADZ/6UAVP+WAKb/jgFv/8oAjf9zAOb+6gA//7IBB//eANH/5QAxADcBOAHnAZIFHwB9An0ABAEMAeQAnwQKAhoBKADlBCcABgGaALoB7AFOAeYBtABqAT8A3QAyAG4BDAAfAdP/HwLG//QAav/FAMv/YgDq/64ASgCgAB4AfwAuAC4ANQAGAF8B+P6dAP//zQFyAAUBuwBxAZIBnAAZASgAXAHp/2sBrP+OAX7/uwHk/7UALwAnAVsB/QNjAe8BWQBwAbIAKQG5AVMCiQHyAA4BXQGSADQBTAHSAYYBQQHDAHUBewBqAgAAdQKh/0EBkf2iAg//WwH//6oB1gD7AhkBnALyAOgBTQBdASEASgHz/4IAj/9EAan/jABs/2sA4P5uAE3+AwDp/cX/Xf2r/gv+lP4a/hX+cv4q/kH+MP9j/v3/vPv1AXL4HwS7+7sBgvn6AYv5fgAs/eb/j/y5//n8kf84/O3+i/2r/k788vvN/h7+Of6C/AD/hv1J/oz9bP5m/T78V/jh/0//QwBE/+D/pP85/wL/uP9Y/7j/Cv4FAFj/KgBO/1MAT/9/AGX/eAC5/3EA4/+CAAQAkAA7AH8AiwBzAMoAfAAeAdoA8QNIAWQEUgFhAwAClQNIAJsBQABZAGYATQB7ADUACQHFABEBigA8AX4AuQB0AFkAgwAxAIcAYgCMAGAALADoAPD/cQGZ/woBMP+dAMH+uwAS/skAE/+fAMr/rQAqAD4BfwBQAUsAOwPi/wABzv8MAY//HgEI/0wBS/9DAcX/NgHp/yABNgDAAFcAowBvANIBcAEVARsBVwGQABkBBQCwAHf/twA1/4oBCv6nAVP/9gBv/8kBtP67ABP/JwHq/ZkAOv8hAeb+uwDS/h0APv/3/3f/xf9G/6z/LP8b/6H+S/8k/l//r/5M/xD/tP7i/oT9qP4n/y7/7/6t/nD/JP+t/zP/vP+3/r7/H/5k/2z+KP+b/gf/xv6+/uD+2/4h/7L+mP61//P+7f/T/k8ALv98AGz/oQAH/20A6/4TAPj+xf9P/hMAO/9BAKz/uwCd/7UAsv/WAXv/IQFJ/68AK/+FAOD/oAASAJsAxP+tAID/DwB7/9n/QP+P/zf/N/9K/078Gf1+/hv+sP7W/0L+RAB4/QsAqf7C/wj/RP+L/vz9Av5+/X/7Qvwg/37/bv/k/8L+qf5q/sv9DAB0/4oAkf9PAOr/mAAcAOEAUQBlAJAAWADAAGUAlQC8AE8ArAAiAcIA7wDAAJQAHgFoAJcBQAA='],
 ['Conservatory Water',-690,-6455,'VAB4CksBdgFU/+EAy/9cAez/qAAQAIsBbAACAYsAuQCCAO8A/AC2ACwBRACgAD0A2wAhAF8BRQMFAD4ANQFQAOcAYwDPANYATwHRAO8AWwCyAFIA+wAyABABqAEfGtj/uABZ/7wBUf9FAZT/lAB6/6gBXf8RAdr/LwCp/UQAHABWAdr/JgGW/0cBeP/1AEv/5ABV/5sAEP+ZAMH+iADo/jgAa/4AALP+sP+T/kn/If9T/z//Kv9Q/9v+rf8n/8v/H//m/+H+uPwHAJf/VP44//P9Xf/e/j3/8/6R/+n+wv9H/7b/hP7j/3L+EADc/tX+Pv4Z/xz+ev99/pH/8/3d/+79BgDv/i8Abv5WAHf+fgB//ucAG/7c/yr/5/9D/jQA2P1tAFP+HAFm/VEADf9CAFf+BwAD/y4D0f/m/+D+EgAU/zEAIf9sAPD+eAA4/48AS/8='],
 ['Reservoir',-1379,-8178,'lgAN1YsDqQTiA8sBvgKwAoEGDAKMCLACHAkLBGgKngOYBxkEYQceB5MK4wbzCcECMAbvACUHpQCWCZEAlgptASgXJgECD3wCrCdBApwYYABmEikDPS6dAOcJx/48B+P9LQXS/UAEl/3fAzr9UwNy/C8DuP3fAdP8EgI9/BcCI/7aALb88ACm/JUA0fxpALb9EADW/1z8pPWnACIAvgNk/SoAaPuY/zr9Vv/n/Lv+vP3u/h3+3v7i/in/LP5G/q3+qP4w/ef8Wfv7+3D8+vzx/KD9k/zI/Vn7mv0d+6/98/tt/mf9Fv9B+9D+cPsG/5L9pv/g+5z/S/is/4D4dwCh/XIAwPJoA5r7DQFq+hoBx/vsAJf9WgDA+NEA+PpKAIb6EwAI+br/DfuW/xj4/v6i9iX+DvwE/wD93f5z/bb+4/2H/jH+Xv7//dr9Rv6x/bT+ZP366/jPqf3p+Ur3vevF/TH6Rf47++H+F/xV/9X7m//B/BYAMfsvALn7igCW/BsBQvttAaH75QGs+54B6vyUA5f6KgQn+3kDy/yJAgz+hwQy/eMDSv7NB/38WQN8/lcEz/0xAxb+EwTj/AQDGf1kBAL8KASb/K0Dbv11AzP+AQYY/YgCd/5sAjb+3gFI/jYCsv2MAef9QwEk/g0BQ/5uAS/9AwEw/bEAyfxdAO78VQDR+nsA4/y6ANv8SwGJ/OoBwPzdAOH+Kga6+MsEjPwzAs3+OwN8/moYOvtEBZn+5Qd3/D8Iuvr+B5X41gZv+AUF9fe3AyT57gIQ/SoDjP1pBU/9DwaF/7EFBAE='],
 ['The Pool',-1504,-8648,'igAJD3sdvgCz/2cBQ/7bATP+3ADM/scAj/5vAKj/cABT/xkASf/a/6z/AwBT/5UBdP0qAWD+OgHM/vwAOP/hAHj/awGt//UADQBpAgP/9wBn/0sB2/6eAO/+UgHW/n8BC/8MBeD+VAFQ/0kBKv8mAWP//QCu/8MA4f/FAAgAdwGvACQAPAAiAIMALAA8AFgAGABiAMn/QACl/5EAzf9JAe//cQGU/0wBSf/lAEn/iABR/2MAFP+BAFn/uwCL/2kAHwBUAEgABgBOAOn/aAAi/x0BCADFADsAoQDNADIB6AABAVIAjwA2AJoABwBOAPX/sAC9/7IAg/4CAgT/IgGb/t0A3v7TAKT+uADQ/uQAEP//ALH+IQKB/x0BIP9jAfL+EQF8/ZsBsv72AGn/wQCG/1sBjf/1AIn/tgCV/ygAcf/0/1z/pv8X/un9FP8g/6L/4P9W/bgAkf9aAPj/XwB/ABQCBQADAXj/2gH2/q4BAP9eARv/twCm/pQBQP8KAfX+/QHU/7sBhgCVA/7/EwHB/2sAwv8FAOL/5f/J////YP+3/TH/g/31/pL9Vv9g/zz+AP/2/XT/u/7b/yD/OACU/gkBfP+AAGr/WgAG/xMAC//s/xn/QQC6/pgAcf7eABL+wQBf//X/yP5U/3D9PP6g/+j/Q/9lAFv//f9Z/t/+LP/W/g//NfykAMH8fwDc/vIAIP/tAEn/tQCb/94AsP+pBXsBkQJJAfsAWwA='],
 ['The Lake',-1308,-6670,'5wEmp2uQZf04BM/+XQKc+2kHw/54AgT/HQEi/2UBjv3AAFL+eP+k/ub/G/8XAOD+TAAE/1wAcv9YAFP/tQAY/ygBDv6EAAr97QBt/6T+FP9i/rD+Vv7j+3j7Cf0e/FP/yP5C/wr+uP3Q/HT/Gv8P/5z9Z/8C/0X+9P4J/PL+1f0pAG//KgBV/wwA4vh8/gH+Zf8Z+xD+Sv4aAFv+TwD8/VQDMf+JAqb+wwOQ/pQCEv7IAmn8dgMj/k4Bu/6+AIP+kgBh/sQAyP2FAUf+/AEW/rQC7/4EAj/+igHM/4QAdv9RAFv/GwD0+80Chv2XAeD9AgFt/qcA2/9UADv/jALz/xsBlAAYAfAE2wayAisC2wDuAIUABgGvAM0Cq/8sA1IA4wCiAMIAVAIQAbkAwAB9ANcANgBiAakAbgbR/7ICk/8OAWH/NgDR/hEArv+w/8H/tP/v/w7/EQDS/sj/VP/F/97/Sf/n/zD9iQC3/rP/c/7r/kX8gfyq+gL5svkz+NP64fdO/bD8IP9k/sv/7/4qAK76H//J/FT+8PzI/o/+9Pzs/Of2hfgy+7b41vbB+P383vzB/J37uv2X+ln+mPrV/zX/v/9o/tr/ZP71/2L+EABj/koAl/2GAKL9XACa/VMAYfwKAFz9IgC//Z4AZfzw/+r+QgBZ/4QAnf94ANv/xgAoAAwChQCAAX8AkwHnAOgAbwAbATIAAQLv/3YBsf9hARcAhAAuAFkBxACPAHYA0QD8ACwAiABpAIkAWgBHAPEAWACeAA8AbQDi/1oAwf9DALj/NACB/0wAm//1ABn/tQHu/l0Apf9HAKf/fwCA/hcAKv/m/zn/R/9K/p7+c/6R/qz+lv9x/8T/f//x/4b/ewAI/t3/C/+F/23/f/+x/8n9Cf9A/+L/xP8VAMr/XgABAFQAjv/BAFP/9/9E/9b/Mf+s/0f/cv+t/hP+6/4C/Xf+dPxi/8j+Zv7s/Tz/0f6P/9D+uf+g/j0ATf64AAH+0gBB/hgCDf2eAPj+6wAI/hQAUv/v/2X/uP/p/l//6v4L/+X+Wv6w/l7/5f71/97+GgDA/msANP9xAHz/swDA/5MAFwCzAEYAuQKwAScClAH3AOgAjgAnAO8A9P+KAJb/cgBK/zcBe/xwAIX73v8S/6T/Vf8k/03/XP+d/0z/Yf9z/xX/4v92/nIAAf+pAU7+vQAX/0QBAv5iAC7+7v/1/cz/wP6p/sj62/9m/gUA1/40AKj+4AAv/QEA9P7m//D+jf+X/aP/N/0bANH+QQBe/7oA8f7WAIb/ywDJ/7wA8f8DARMARwF4AKwAfwCMAN8APwCjACwA1wAKAQQD+gCcAz8AggFXAMMAYACaACAAhAD7/5cAtv8GAYT/0wC6/60A2P/XAAsAzgBtACsCBABVAdL/XQE0/2AC7PyJBIf/+QCb/zwCBwDqACIAvAE0ADoBewBzAZoA+gDwACEBjgE2AdkA2QDfAFkBdwDvACQAdwAMAE8CGwAPATwA0AB4APcAUQAGAS8A8gAqACAC2v8WAhkAQgGEAHICbQC1ALAAlwAQACIAqgBfAM8ATwApAVMArAEtAIkCev+/AIf/aQBh/1sA8/6hAIn+6wDc/k8AMf8AACb/q/+r/S8Ab/xoACj+GgAU/93/nv+T/5P/H/9Z/7v/WP8lAJ//KwDg/4AAAgCRAEMAawDiAFcAegDOAVgBwQACAWcAtgBLAPYABwCnANb/hAEH/2MCyf9KAeb/DQhVAZ0CwQGLAQUCOgEuAnoAkwLt/2wB4v9yAYP/ZQHF/zkBDgABAjQD1f9aAm7/cgPb/kUC5P9YAYQAPwS0AbgIZQAUBbv/BgESAL0AwwANAl4AiQHq/+0BXgA9ARABXQJqACoBZwBEA+7/TwS8//oFEAAxAsb/RAEOAFkAzf8jAXYCFwOcBPICiQO+AdMCFgDXAlH+EQCx/38AVf/0/8H+XwBy/p8E8PqhBbH99gCr/1QB1f9JAUMAZwApADYAVgBeAOv/PgC5/2sAGf84ACX/gABt/7oBp//nBBQAfQR2/6IDOP8jBEf/cQNc/psAlf+WABH/xADv/acAJf3i/1v/Fv6Y+/v/8P59AAD/wABL/1EBqv9jALL/bgD2/gIADf88AFr/ywDx/n8Buv4iAM3/eQDZ/Q8AU/9dAHT/+gB//7cCCQB6APP/fACs/5wACv/yASn/8ADm/2oAPwBbAKAAHwA2Abf/zgHF/sIBaP/pAQwAtgANAacBNwC+AEUALQOx/w4Env+CA6//+gEDANEATgDNALcApQCnAGEAgwBuAEoA7QAaAEEBRAApAf//3wDo/yQABAD+AH0AawFXAKsAFAAYATIANAFPABAIzP+4AyEASwHkAIUBcwFCAf4AVgDlAP7/ugC//3gAQv/5ALf9cgED/fYAS/6UAOP9xQCm+7EABf3bAP79OgCa/qoAUP1KAeP4fADG/qoA3v6nAUf+nANg/SgBYf/7Aln/8wBv/wQCFv7QAXn9FAEn/+MAvP8/ATIAOgHUACUL5goBAD0Aqf/qAEj+mAOa/ToGLP5JAhb4BgZ9+IoHNP9n/9/+GgHyAfsB1AD5/vcAtACp/oMBDgCSSPyNfAC3/1QAb/8gAAD/p/97/4v6w/rT//T/Rv9sAIr/nQAg/v8D5//IACAAZgBxAH8AmgX1AA=='],
 ['Turtle Pond',-1115,-6884,'mwDyGTcAQgaBAQYBGAAiAej/PgDe/5IAWP9aAM3/hADh/+wAIgDxAG0AUABlAEcAyQAPAKsA8f+0AMb/8gCQ/8MAPv6/AcD/ZQC+//cAEgCVAFQA2QAAAdMAtABOACMCWAAEAdz/GwGe/1gBAf+xARj+6AAn/4gB2v7dAIz/PwJA//wA0v+XArMAowAPAG8A8P/lALT/xgCa/+MAVP8KARD/6gCW/w8Brf/HAPX/swA1AHkAQQBFADkAXQB9AH4ALgGbACgCwgADAdYAngBKAZ4AeQBTANoAEAF6ABUBy/8dA7X/IAL4/xgBhwDJA9L/EAEd/ykCff+gAOX+4ABC/1gAZf8gAF////+v/n3/P//c/xL/UQDb/gkAAv81AGr9vAB+/oQARP8oALn9DwAu/q3/AP9s/5j/dP+r/4b+8v+A/iAATf3i/wj/xf9q/5j/nP9+/8D/bv/6/yf/RgAM/5UAoP4CAaT+jgHJ/ikBkv77AMX+fwA//zQAB/8VAGb/JwBJ/iUA6v79/+z+WAAW/CECl/5SAET7kwAq/08ALf+iAFL/tgCJ//7/r//b/xb/Dv98/9//2v7UABX96AKz/mIAo//q/6//Nv/V/7r/1f/6/4f/QQAs/7IAWv8jAJL/3v94/3f/1/+g/+D/J/88AF/+2P9y/73/5P8a//n/Of/b/83/Pf8KAIL/MQDC//7/av+n/53/M/+u/yL+iv9B/oX9ZP/t/oP/n/7D/73+FQBU/0YAXv8eAev+xQGL/rkDKfx8Aiv+TwXq/YwAtP/FADX/XQEu/ykBkf9KAbb/fgCa/3ED/vuhAIP/iADA/yMALQy7C3v9nAJD/xgA7P5LADr/UACF/3kAbP8gAb3/0wDc/84ADwBsATYASAFOAN4ApwDhANoA2ACEAFQA6AAqAJ0A4P/sALT/zwB+/4YCRv1HAb79QgA8/xkAPP/U/6b+IwAU/9MAu/5pAPr+/f8l/7n/dv+2/7P/N//G/wz/AwBG/yIAe/9HAHb/gwA='],
 ['Harlem Meer',-1116,-9266,'6gApK3kPhQIB//wBuP7GABH/ZAb1/+0IcQArBX4AgwWyAHsA9/+NAML/TQDD/5sBNv6/AJ7/iADY/34BVARiAYb/NwEJAyUBs/8TA93+2f+Y/90Akf/uAD//tQCz/ykBEwBYAVoAXAJsANIABgDiAc3/owCk/2MA4P8eAUj/lAB5/8gCo/6GAHb/bwAr/ywAMf8cAB7+OwB7/6IAR/82ANz/lgC+/xoCZv+5AR4AdAFzAB4BIgDzAN7/DgFx/+gAT//jABD/NQFz/sgAZf8OAYr/nAIc/x0B1f/ZAR0AHQK5/y4BGwDVAFoA8ACoAMYA5QCiAqsDegCNAIYAZgCuAFcAhwB2AMoAvQE8AB4BIwA3Ae//HAGz/08CGQDeA9n/AQRm/2EE0P5JB8P/6wFDACoBIQBQAff/VwHO/z4Bj/9HAef9LAQE/8UD5/8UAjMAtQGCAEcB6QBLAR8C6QM1ATcDUwG8AmABYQJNAOAAJgAyAev//wDP/nIEuP4LA4b+mgKL/y4BoP/FAZj/WwMiAJQBUgD5AaMAXQIgAEACWQD0ABUBTQJOARoCDgChALr/zgCf/2sAK/87ABP/DwAV/z4AUP92AJT+yAFV/pgAn/7GAAT+VgEx/1AALf8QADf/nP+S/0//xP+I/vL/wv2MAFf8awFY/KcAE/5jAFH+NgAB/v7/3v7f/1H+rP/2/f/+rPyq/nj80/5//cz+Kv58/i3+z/08/g/+nv4m/t/+lv+o/0b/kf8w/8f/7PzO/z79UABU/1MAl/9oACD/aAFZ/5sAF/+GAFf/DgBc/5f/of84/xEAF/3S/xz8q/9y/nj/Mf4I/8j9Jf9i/jj/z/5H/t/9L/0W/Yv/N/9U/2D+5/7N/mT/c/8//Q3/X//n/y3/DAAM/y4AIP9JAC7/cgBp/iIBhP5mAVj/1ACa/1IBEv/nAED/aAAp/yAA5/7f/5H+YP/l/gX/tv+J/7z/Pf/0//j+WwAL/ysB6/tKAIL91P+Y/Sj/Gf4s/7P+A//a/qf9F/6m/kD/bv58/6b9Zv/F/tf/zf7p/8z+EADj/n4AHv3FAZT+OgEf/RsC2/wRA0v9BQSJ/ZMF3vzVBdT7LQWa9pcHDv4oAQX+1ADy/fP/VP1V/xf6z/6w+z7/df4Z/8X+of7d/bL7pf4x+8b+c/YgACP8xwCR/U8Bt/0zAZv9HAFE/VkB6f16Amf9gQHP/dsAj/3mANv+SAEv/7ABRf/sB6H+3Qh7/5AGW/4dAH0bkTulAKL/MAEb//EAIv/+AMz+UgGh/mkAef91AET/QQAX//f/MP/I/y3/qf9W/0f/JP88/zf/Qv93/0j+CP9t/+3/Lf8XAOv9CQKh/rYB7/4MAp7/mwEFACIBxwBzAk8AjQCUAMYAxABvAIYAEADdANf/'],
 ['Morningside',-1866,-9552,'MwD2BxwCMAC7/zgASP9dAJb/tQCd/wwBKABOAEAAXgDCAEIAwgD4/1MB2P/mAA8AtABTAF0BLABrACAAFAHP/wwBvQCsAZMA3wCTAGEABQJKAFQC4wINAJMAhv8mAgUA8wOvACAHxv+LAMX/MQBj/1kA//5sACf/MQAR//v/HP/H/zr/nv/E/Rb+1/7O/rf9VP2K/2r/p/9j/zz/Hf5j/6v9S//b/aP+of63/uP+Y/9I/lf/Y/1DANP+sgCL/ngB7f7xAR3/3AH8/rcAMf8QAJkF3BAjAPgAOADTAEMBzQJYAGYAqQBpACIABACDAXT+nQDq/mr/5f1S/+r+2f69/uH+O/+b/xsAwf8oAGb/XQE=']
 ]
 function unpack(x,z,data){
   const raw=atob(data),word=i=>raw.charCodeAt(i)|raw.charCodeAt(i+1)<<8
   const rings=[]
   for(let j=0;j<raw.length;){
     const n=word(j);j+=2
     let X=x,Z=z,R=[]
     for(let i=0;i<n;i++,j+=4){
       // First pair is unsigned with respect to a floored origin.
       const dx=word(j),dz=word(j+2)
       X+=.01*(i?(dx<<16)>>16:dx)
       Z+=.01*(i?(dz<<16)>>16:dz)
       R.push([X,Z])
     }
     rings.push(R)
   }
   return rings
 }
 // Unsigned shoreline distance, in decimetres. The field is continuous at
 // tile boundaries, including the island in the Lake. No depth or colour
 // buffer needs copying. Economy mode uses half resolution.
 function shoreMap(T,rings,box,eco,step=eco?4:2){
   const X=box[0]-2*step,Z=box[1]-2*step
   const w=Math.ceil((box[2]-X)/step)+3,h=Math.ceil((box[3]-Z)/step)+3
   const a=new Uint8Array(w*h).fill(255)
   const edge=step*10,diag=Math.round(edge*Math.SQRT2)
   for(const R of rings){
     let x=R.at(-1)[0],z=R.at(-1)[1]
     for(const [u,v] of R){
       const d=Math.ceil(Math.hypot(u-x,v-z)*2/step)||1
       for(let i=0;i<d;i++){
         const s=(x+(u-x)*i/d-X)/step,t=(z+(v-z)*i/d-Z)/step
         for(let l=t|0;l<=(t|0)+1;l++)for(let m=s|0;m<=(s|0)+1;m++){
           const j=l*w+m
           a[j]=Math.min(a[j],Math.round(edge*Math.sqrt((l-t)**2+(m-s)**2)))
         }
       }
       x=u;z=v
     }
   }
   for(let i=w+1;i<a.length-1;i++)a[i]=Math.min(a[i],a[i-1]+edge,a[i-w]+edge,a[i-w-1]+diag,a[i-w+1]+diag)
   for(let i=a.length-w-2;i>0;i--)a[i]=Math.min(a[i],a[i+1]+edge,a[i+w]+edge,a[i+w+1]+diag,a[i+w-1]+diag)
   const map=new T.DataTexture(a,w,h,T.RedFormat)
   map.name='Ponds / distance to shore';map.minFilter=map.magFilter=T.LinearFilter;map.needsUpdate=true
   return {map,rect:new T.Vector4(X-step*.5,Z-step*.5,1/(w*step),1/(h*step))}
 }
 const blank=T=>{const map=new T.DataTexture(new Uint8Array([255]),1,1,T.RedFormat);map.needsUpdate=true;return {map,rect:new T.Vector4()}}
 // One plane per *relief* face, independent of survey triangulation. Test
 // flat interiors first so the Reservoir needs only its outline vertices.
 function geometry(T,h,points,ids,offset){
   const p=[],planes=[],indices=[],field=h.field
   const level=(x,z)=>h(x,z)+offset
   function emit(poly){
     if(poly.length<3)return
     const [x,z]=poly[0],y=level(x,z)
     let sx=0,sz=0,D=0
     for(let j=2;j<poly.length;j++){
       const [a,b]=poly[j-1],[c,d]=poly[j]
       D=(b-z)*(c-x)-(d-z)*(a-x)
       if(Math.abs(D)<1e-7)continue
       const u=level(a,b)-y,v=level(c,d)-y
       sx=((b-z)*v-(d-z)*u)/D;sz=((c-x)*u-(a-x)*v)/D;break
     }
     if(Math.abs(D)<1e-7)return
     const first=p.length/3
     for(let i=0;i<poly.length;i++){
       const [u,v]=poly[i]
       p.push(u,level(u,v),v)
       planes.push(sx,sz,y-x*sx-z*sz)
       if(i>=2)indices.push(first,first+i-(D>0?1:0),first+i-(D>0?0:1))
     }
   }
   function uniform(a,b,c){
     if(!field)return !h.polygon
     const {X,Z,D,W,values}=field
     const x=Math.floor((Math.min(a[0],b[0],c[0])-X)/D),z=Math.floor((Math.min(a[1],b[1],c[1])-Z)/D)
     const u=Math.ceil((Math.max(a[0],b[0],c[0])-X)/D),v=Math.ceil((Math.max(a[1],b[1],c[1])-Z)/D)
     const value=values[z*W+x]
     for(let j=z;j<=v;j++)for(let i=x;i<=u;i++)if(values[j*W+i]!==value)return false
     return true
   }
   for(let i=0;i<ids.length;i+=3){
     const a=points[ids[i]],b=points[ids[i+1]],c=points[ids[i+2]]
     if(!h.polygon||uniform(a,b,c))emit([a,b,c])
     else if(Math.abs(h(...a)-h(...b))<1e-5&&Math.abs(h(...a)-h(...c))<1e-5){
       const pieces=[],y=h(...a)
       let flat=true
       h.polygon([a,b,c],q=>{pieces.push(q);if(flat&&q.some(v=>Math.abs(h(...v)-y)>.00001))flat=false})
       if(flat)emit([a,b,c]);else for(const q of pieces)emit(q)
     }else h.polygon([a,b,c],emit)
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   g.setAttribute('grade',new T.Float32BufferAttribute(planes,3))
   g.setIndex(indices);g.computeBoundingSphere()
   return g
 }
 // A reflected view of existing canopy instances. Use the original
 // compact profiles and surveyed positions, even in cells where the full
 // trees normally replace them. The sky comes through transparent gaps.
 // Shared centre of the Wagner Cove platform, from Cherry Hill's park grid.
 const dockX=-1126.536,dockZ=-6154.04
 function mirror(k,opt){
   const {T,renderer:r,camera}=k
   if(k.eco||!r?.capabilities?.isWebGL2||!camera)return
   const scene=new T.Scene(),view=new T.PerspectiveCamera(82,2,.23,2710)
   scene.matrixWorldAutoUpdate=false
   const matrix=new T.Matrix4(),frustum=new T.Frustum(),sp=new T.Sphere()
   const hidden=new T.BufferGeometry(),pool=[],last=new T.Vector3(),heading=new T.Vector3(),axis=new T.Vector3(),color=new T.Color()
   const stat={calls:0,triangles:0,passes:0,ms:0},priorSun=new T.Vector3()
   let target,source,since=-5,previous=null,revision=-1,enabled=true
   let places,buildings,north,landing,lookout,dana,davis,lastDock=0
   const leaves=new T.ShaderMaterial({
     name:'Ponds / reflected foliage',toneMapped:false,
     uniforms:{profiles:{value:null},level:opt.surfaceY},
     vertexShader:`
       uniform float level;
       attribute vec3 root;
       attribute vec4 form;
       varying vec2 uvTree;
       varying vec3 tint;
       void main(){
         vec3 v=root-cameraPosition;
         if(dot(v,v)>1150000.||root.y+form.y*.125<level){gl_Position=vec4(0.,0.,2.,1.);return;}
         float g=floor(form.z/64.)/3.;
         vec2 a=fract(root.xz*vec2(.217,.352)+root.zx*.147)-.5;
         float kind=mod(floor(form.z*.125),8.);
         float shape=(kind>5.5?2.:kind>3.5?1.:kind)*2.+mod(form.z,2.);
         if(g>.5&&abs(a.y)>.333)shape=shape-mod(form.z,2.)+mod(floor(form.z*.5),2.);
         shape+=8.*step(0.,a.x);
         uvTree=vec2((shape+.008+.984*uv.x)/16.,.5*uv.y);
         float w=form.x*.125*(1.+g*(.024+.179*a.x)),h=form.y*.125;
         vec3 p=root+vec3(0.,h*uv.y,0.);
         p.xz+=normalize(vec2(-v.z,v.x)+.00001)*((uv.x-.5)*w+(.083+.169*g)*h*uv.y*a.y);
         tint=mix(vec3(.061,.109,.038),vec3(.172,.186,.066),a.x+.5)*form.w/175.;
         gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
       }
     `,
     fragmentShader:`
       uniform sampler2D profiles;
       varying vec2 uvTree;
       varying vec3 tint;
       void main(){
         vec4 f=texture2D(profiles,uvTree,-1.2);
         if(f.a<.29)discard;
         gl_FragColor=vec4(tint*(.12+f.r/f.a)*(.53+.82*uvTree.y),1.);
       }
     `
   })
   const stone=new T.ShaderMaterial({
     name:'Ponds / reflected masonry',toneMapped:false,side:T.DoubleSide,vertexColors:true,
     uniforms:{level:opt.surfaceY,solar:opt.solar},
     vertexShader:`
       varying vec3 pos,tint;
       void main(){
         tint=color;
         vec4 p=modelMatrix*vec4(position,1.);
         pos=p.xyz;
         gl_Position=projectionMatrix*viewMatrix*p;
       }
     `,
     fragmentShader:`
       varying vec3 pos,tint;
       uniform float level;
       uniform vec3 solar;
       void main(){
         vec3 N=normalize(cross(dFdx(pos),dFdy(pos)));
         if(pos.y<level+.06)discard;
         vec3 stone=all(greaterThan(tint,vec3(.98)))?vec3(.22,.198,.164):tint;
         float haze=smoothstep(160.,2120.,length(cameraPosition-pos));
         vec3 color=mix(stone*(.412+.788*max(dot(N,solar),0.)),vec3(.183,.217,.251),haze*.828);
         gl_FragColor=vec4(color,1.);
       }
     `
   })
   // A 384 px image cannot resolve individual facade bays. Project a
   // compact wall silhouette for surveyed buildings above the local trees.
   // One shared buffer, filled on lake changes only, keeps reflections
   // stable when the skyline's individual blocks unload or become detailed.
   const capacity=1240,proxyGeo=new T.BufferGeometry()
   const corners=new Float32Array(capacity*8*3),tones=new Uint8Array(capacity*8*3),walls=new Uint16Array(capacity*24)
   for(let i=0;i<capacity;i++)for(let j=0;j<4;j++){
     const a=i*8+j,b=i*8+(j+1)%4
     walls.set([a,b,a+4,a+4,b,b+4],i*24+j*6)
   }
   const vertices=new T.BufferAttribute(corners,3).setUsage(T.DynamicDrawUsage)
   const pigments=new T.BufferAttribute(tones,3,true).setUsage(T.DynamicDrawUsage)
   proxyGeo.setAttribute('position',vertices);proxyGeo.setAttribute('color',pigments)
   proxyGeo.setIndex(new T.BufferAttribute(walls,1))
   const proxy=new T.Mesh(proxyGeo,stone)
   // Fog and scene lighting differ from the walking camera. Compile these
   // actual materials for the reflection scene, including the two unlit
   // willow variants used when the north bank enters the small probe.
   const brush=new T.MeshBasicMaterial({map:new T.Texture(),side:T.DoubleSide,
     vertexColors:true,alphaTest:.219,toneMapped:false})
   const bark=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})
   function prepare(compile){
     const group=new T.Group()
     group.add(new T.Mesh(hidden,leaves),new T.Mesh(hidden,stone),
       new T.Mesh(hidden,brush),new T.Mesh(hidden,bark))
     return compile(group,scene)
   }
   // One-shot survey per basin. On a sudden jump keep the tree mirror
   // live while looking up the towers in short slices. Cache just the
   // top 1,240 boxes per lake, not the original landmark records.
   const skyline=new WeakMap()
   let skylineBody=null
   function* silhouettes(body){
     const [left,north,right,south]=body.box
     const records=k.world.plan?.places,sites=k.world.marks?.places
     const xyz=new Float32Array(corners.length),rgb=new Uint8Array(tones.length)
     let n=0,work=0
     if(records&&sites){
       const X=(left+right)*.5,Z=(north+south)*.5,level=body.level
       const ranked=[]
       for(let i=0;i<sites.length;i++){
         if(!(++work%128))yield
         const b=sites[i].b
         if(!b?.members||Math.abs(X-b.x)>2670||Math.abs(Z-b.z)>2670)continue
         for(const bin of sites[i].p.bins||[]){
           if(!(++work%128))yield
           const p=b.members[bin],h=records[bin]?.h
           if(!(h>15)||!p||p.length<3)continue
           const dx=Math.max(0,left-p[0][0],p[0][0]-right)
           const dz=Math.max(0,north-p[0][1],p[0][1]-south)
           const dist=Math.sqrt(dx*dx+dz*dz)
           if(dist>2440||h<dist*.061)continue
           const top=h+(k.height?.(p[0][0],p[0][1])||0)
           if(top<level+8)continue
           ranked.push({p,top,score:(top-level)/(dist+75),bin:+bin})
         }
       }
       yield
       ranked.sort((a,b)=>b.score-a.score)
       yield
       for(const {p,top,bin} of ranked){
         if(n===capacity)break
         if(!(n%96))yield
         const [x,z,u,v]=CityGeo.bbox(p)
         if(u-x<1||v-z<1)continue
         const tone=bin%4
         for(let j=0;j<8;j++){
           const high=j>3
           const a=(n*8+j)*3
           xyz[a]=((j+1)&2)?u:x;xyz[a+1]=high?top:level-10;xyz[a+2]=(j&2)?v:z
           const value=high?90+21*tone:52+11*tone
           rgb[a]=value;rgb[a+1]=value-(bin%7);rgb[a+2]=value+7*tone-15
         }
         n++
       }
     }
     return {xyz,rgb,n,sphere:new T.Sphere(new T.Vector3((left+right)*.5,93,(north+south)*.5),2970)}
   }
   function survey(body){
     if(skylineBody===body)return
     let job=skyline.get(body)
     if(!job)skyline.set(body,job={steps:silhouettes(body)})
     if(job.steps){
       const until=performance.now()+.72
       do{
         const next=job.steps.next()
         if(next.done){skyline.set(body,job=next.value);break}
       }while(performance.now()<until)
       if(job.steps)return
     }
     corners.set(job.xyz);tones.set(job.rgb)
     vertices.needsUpdate=pigments.needsUpdate=true
     proxyGeo.setDrawRange(0,job.n*24);proxyGeo.boundingSphere=job.sphere
     skylineBody=body;revision=-1
   }
   function update(time,eye,body){
     opt.probeWeight.value=0
     if(!enabled||!body||!k.world)return
     // The first explicit tick precedes the parallel shader submission.
     // Defer the tiny mirror until the program cache has had a chance to
     // link. Screen and analytical reflections remain active in the gap.
     if(!k.prepare&&!window.walk)return
     const level=body.level,alt=eye.y-level
     if(alt<.08||alt>200)return
     camera.getWorldDirection(heading)
     const [x,z,X,Z]=body.box
     if((heading.x>0?X-eye.x:x-eye.x)*heading.x+
        (heading.z>0?Z-eye.z:z-eye.z)*heading.z-alt*heading.y< -5)return
     survey(body)
     // Keep the same 384 × 192 target. On a narrow view across Turtle
     // Pond the broad default field spent most of its pixels offscreen.
     // Tighten it around the reflected ray while allowing a little pan.
     const aperture=body.name==='Turtle Pond'&&Number.isFinite(camera.fov)?
       Math.min(82,Math.max(24,camera.fov+4.5)):82
     const factor=aperture/82
     heading.y=Math.max(.23*factor,-heading.y)
     heading.normalize()
     // Keep the small list of reflected landmarks stable while their
     // streamed details are replaced. A single timber batch captures the
     // eaves, deck and open railing at Wagner Cove, even off screen.
     if(places!==k.world.marks.places){
       places=k.world.marks.places
       buildings=places.filter(p=>p.name==='bethesda'||p.name==='belvedere'||p.name==='bowBridge')
       north=places.find(p=>p.name==='northPool')
       lookout=places.find(p=>p.name==='belvedere')
       dana=places.find(p=>p.name==='isleMeer')
       davis=places.find(p=>p.name==='davisCenter')
       landing=places.find(p=>p.name==='cherryHill')
     }
     const cove=body.name==='The Lake'?(eye.x-dockX)**2+(eye.z-dockZ)**2:Infinity
     const dock=cove<92**2&&landing?.group?.visible?landing.group:null
     const liveDock=dock?.id||0
     const elapsed=time-since
     const current=(k.world.stats.loads||0)+k.world.marks.pending.length
     if(body===previous&&elapsed>=0&&last.distanceToSquared(eye)<324){
       opt.probeWeight.value=1
       // At the landing a fraction of a metre of parallax shifts a post
       // visibly. Keep the same capture cadence and refresh on a LOD swap.
       const still=last.distanceToSquared(eye)<(dock&&cove<24**2 ? .018 : .65)&&
         axis.dot(heading)>1-.009*factor*factor&&Math.abs(view.fov-aperture)<1.5
       const sameLight=!opt.solar||priorSun.dot(opt.solar.value)>.996
       if(elapsed<.152||still&&sameLight&&lastDock===liveDock&&(elapsed<1.2||revision===current))return
     }
     const started=performance.now()
     if(Math.abs(view.fov-aperture)>.1){
       view.fov=aperture
       view.updateProjectionMatrix()
     }
     opt.surfaceY.value=level
     view.position.set(eye.x,2*level-eye.y,eye.z)
     axis.copy(heading)
     view.lookAt(heading.add(view.position));view.updateMatrixWorld(true)
     matrix.multiplyMatrices(view.projectionMatrix,view.matrixWorldInverse)
     frustum.setFromProjectionMatrix(matrix)
     let n=0,tris=0
     function use(o,m){
       const g=o.geometry
       if(!g?.boundingSphere||!o.visible||!g.attributes.position||o.isInstancedMesh||n>=24)return
       sp.copy(g.boundingSphere).applyMatrix4(o.matrixWorld)
       if(!frustum.intersectsSphere(sp))return
       const count=Math.min(g.drawRange.count,g.index?.count||g.attributes.position.count)/3*(g.instanceCount||1)
       if(tris+count>121000)return
       tris+=count
       const a=pool[n]||=new T.Mesh(hidden,m)
       a.material=m;a.geometry=g;a.matrixWorld.copy(o.matrixWorld);a.matrixAutoUpdate=false;a.frustumCulled=false
       scene.children[n++]=a
     }
     if(dock)for(const m of dock.children)if(m.material?.userData?.wagnerMirror)use(m,stone)
     if(body.name==='Harlem Meer'&&davis?.group?.visible){
       // Only the piles, underside and guard of the south promenade.
       for(const m of davis.group.children)if(m.material?.userData?.meerEdge)use(m,stone)
     }
     if(body.name==='Harlem Meer'&&dana?.group?.visible){
       // Retain only the textured Center on the north bank, even though
       // this district includes the much larger Conservatory Garden.
       for(const m of dana.group.children){
         const mat=m.material?.userData?.poolMirror
         if(mat)use(m,mat)
       }
     }
     if(body.name==='Turtle Pond'&&lookout?.group?.visible){
       for(const m of lookout.group.children){
         const mark=m.material?.userData
         if(mark?.poolMirror)use(m,mark.poolMirror)
         else if(mark?.pondTimber)use(m,stone)
       }
     }
     // Reserve the near tree before filling the fixed reflection budget
     // with distant canopy. Its mapped shoots leave water visible below.
     if(body.name==='The Pool'){
       const willows=north?.group
       if(willows?.visible)for(const m of willows.children){
         const mirror=m.material?.userData?.poolMirror
         if(mirror)use(m,mirror)
       }
     }
     source=source||k.scene.children.find(o=>o.name==='Manhattan · middle distance canopy')
     if(source?.visible)for(const o of source.children){
       if(!o.visible||!o.geometry.attributes.root||!o.material.uniforms.profiles)continue
       const c=o.geometry.boundingSphere.center
       if((c.x-eye.x)**2+(c.z-eye.z)**2>1650**2)continue
       leaves.uniforms.profiles.value=o.material.uniforms.profiles.value
       use(o,leaves)
     }
     if(skylineBody===body&&proxyGeo.drawRange.count)use(proxy,stone)
     for(const o of buildings){
       if(!o.group?.visible||o.dist>450)continue
       for(const m of o.group.children){
         const mat=m.material
         if(!m.geometry||mat?.transparent||m.geometry.isInstancedBufferGeometry)continue
         // Do not fill the transparent gaps between island rushes with
         // solid triangles or resubmit the dock as a second mesh.
         if(o===lookout&&(mat?.alphaTest||mat?.userData?.poolMirror||mat?.userData?.pondTimber))continue
         use(m,stone)
       }
     }
     for(const c of k.world.live.values())if(c.group?.visible&&c.dist<360){
       for(const m of c.group.children)if(m.name.startsWith('Wall elevations '))use(m,stone)
     }
     if(!n)return
     if(!target){
       target=new T.WebGLRenderTarget(384,192,{minFilter:T.LinearMipmapLinearFilter,generateMipmaps:true})
       target.texture.name='Ponds / reflected branches';target.texture.generateMipmaps=true
       opt.probe.value=target.texture
     }
     const old=r.getRenderTarget(),face=r.getActiveCubeFace(),mip=r.getActiveMipmapLevel(),alpha=r.getClearAlpha(),auto=r.autoClear,dirty=r.shadowMap.needsUpdate
     r.getClearColor(color)
     try{
       r.setRenderTarget(target);r.autoClear=true;r.setClearColor(0,0)
       r.render(scene,view)
       opt.reflection.value.copy(matrix)
       if(opt.solar)priorSun.copy(opt.solar.value)
       opt.probeWeight.value=1;previous=body;since=time;last.copy(eye);revision=current;lastDock=liveDock
       stat.passes++;stat.calls=n;stat.triangles=tris;stat.ms=performance.now()-started
     }finally{
       r.setRenderTarget(old,face,mip);r.autoClear=auto;r.setClearColor(color,alpha)
       r.shadowMap.needsUpdate=dirty
       for(let m of scene.children)m.geometry=hidden
       scene.children.length=0
     }
   }
   return {stat,prepare,update(time,eye,body){
     try{update(time,eye,body)}catch(e){enabled=false;opt.probeWeight.value=0;console.warn('Pond reflection unavailable',e)}
   },dispose(){target?.dispose();proxyGeo.dispose();hidden.dispose();stone.dispose();leaves.dispose();brush.map.dispose();brush.dispose();bark.dispose();source=null;pool.length=0}}
 }

 // Low emergent sedges occupy the water side of natural banks. Keep
 // formal coping, fountains, boat landings and both landmark bridges bare.
 function* banks(k,bands){
   const {T}=k
   let seed=27
   const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
   const canvas=document.createElement('canvas')
   canvas.width=512;canvas.height=256
   const c=canvas.getContext('2d')
   // Reuse one quadrant of the sedge atlas for wet soil and chipped stone.
   // The red and green channels encode grazing light and grain independently.
   const gravel=c.createImageData(256,128)
   for(let i=0;i<gravel.data.length;i+=4){
     if(!(i%16384))yield
     const g=69+123*random(),a=46+157*random()
     gravel.data[i]=g;gravel.data[i+1]=a;gravel.data[i+2]=g;gravel.data[i+3]=255
   }
   c.putImageData(gravel,0,0)
   c.save();c.beginPath();c.rect(0,0,256,128);c.clip()
   for(let i=0;i<1710;i++){
     if(!(i%82))yield
     const x=random()*256,y=random()*128,d=.34+3.5*Math.pow(random(),3.4)
     const a=random()*3.14,hue=58+random()*133|0
     for(let u=x-d<0?-1:0;u<=(x+d>256?1:0);u++)for(let v=y-d<0?-1:0;v<=(y+d>128?1:0);v++){
       c.fillStyle='rgba(45,51,45,.77)';c.beginPath();c.ellipse(x-u*256+.47,y-v*128+.62,d,.69*d,a,0,6.29);c.fill()
       c.fillStyle='rgba('+hue+','+(hue+26)+','+hue+',.81)';c.beginPath();c.ellipse(x-u*256,y-v*128,d,.588*d,a,0,6.29);c.fill()
     }
   }
   c.restore()
   for(let index=1;index<4;index++){
     const x0=(index%2)*256,y0=(index>>1)*128
     c.save();c.beginPath();c.rect(x0+5,y0+5,246,120);c.clip()
     for(let i=0;i<(index===1?187:125);i++){
       if(!(i%38))yield
       const x=x0+55+146*random(),y=y0+124
       const a=(x-x0-128)/73
       const dx=a*random()*41+(random()-.5)*52
       const dy=(.19+random()*.768)*(1-.414*a*a)*(index===1?89:118)
       const width=.49+random()*(index===1?1.243:1.863)
       const top=y-dy-7,shade=random()
       const hue=shade<.11?'#ad9059':shade<.27?'#919044':shade<.57?'#648033':shade<.74?'#82984c':'#516530'
       c.fillStyle=hue
       const end=top+Math.abs(dx)*.31
       c.beginPath();c.moveTo(x-width,y)
       c.quadraticCurveTo(x+dx*.23-width,top+dy*.061,x+dx,end)
       c.quadraticCurveTo(x+dx*.23+width,top+dy*.061,x+width,y);c.fill()
       if(index===2&&Math.abs(dx)<13&&dy>68){
         c.lineWidth=1.16;c.strokeStyle='#ae9c57'
         c.beginPath();c.moveTo(x,y);c.lineTo(x+dx,top);c.stroke()
         c.lineWidth=2.95;c.strokeStyle='#553a1f'
         c.beginPath();c.moveTo(x+dx,top+6);c.lineTo(x+dx,top-5);c.stroke()
       }
       if(index===3&&dy>55&&random()<.465){
         const tilt=.17*dx+4*random()
         c.strokeStyle='#7d8c36';c.lineWidth=1.1;c.beginPath();c.moveTo(x,y);c.lineTo(x+tilt,top+10);c.stroke()
         for(let l=0;l<8;l++){
           const s=l/9
           c.beginPath();c.ellipse(x+tilt*s+(l%2?-5:5),y-s*(dy-5)-7,2.8,5.65,l%2?-.741:.741,0,6.29);c.fill()
         }
       }
     }
     c.restore()
   }
   yield
   const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace
   const mat=new T.ShaderMaterial({
     name:'Ponds / sedge and shingle',fog:true,side:T.DoubleSide,lights:true,
     uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),...T.UniformsUtils.clone(T.UniformsLib.lights),sedge:{value:tex},clock:k.time,windmap:bands,
       bankSun:k.daylight?.uniforms.nySunDir||{value:new T.Vector3(-.263,.785,.559)},bankLight:k.daylight?.uniforms.nySkyLight||{value:new T.Color(1,1,1)}},
     vertexShader:`
       #include <common>
       #include <logdepthbuf_pars_vertex>
       #include <fog_pars_vertex>
       #include <shadowmap_pars_vertex>
       uniform float clock;
       attribute vec2 leaf;
       varying vec2 coord,site,bed;
       varying float shade;
       varying vec3 point;
       void main(){
         vec3 p=position;
         bed=leaf;
         shade=.72+.27*sin(p.x*.67+p.z*.432);
         coord=uv;site=p.xz;point=position-cameraPosition;
         if(leaf.x>.0){
           float fade=leaf.x>2.?1.-smoothstep(169.,322.,length(point)):1.-smoothstep(84.,145.,length(point));
           p.y+=leaf.y*(fade-1.);
           p.xz+=vec2(.046,.021)*leaf.y*(sin(clock*1.34+p.x*.63-p.z*.014)+.55*sin(clock*3.+p.z));
         }
         vec4 worldPosition=vec4(p,1.);
         vec3 transformedNormal=mat3(viewMatrix)*vec3(0.,1.,0.);
         #include <shadowmap_vertex>
         vec4 mvPosition=modelViewMatrix*vec4(p,1.);
         gl_Position=projectionMatrix*mvPosition;
         #include <logdepthbuf_vertex>
         #include <fog_vertex>
       }`,
     fragmentShader:`
       #include <common>
       #include <logdepthbuf_pars_fragment>
       #include <fog_pars_fragment>
       #include <packing>
       #include <lights_pars_begin>
       #include <shadowmap_pars_fragment>
       #include <shadowmask_pars_fragment>
       uniform sampler2D sedge,windmap;
       uniform vec3 bankSun,bankLight;
       varying vec2 coord,site,bed;
       varying float shade;
       varying vec3 point;
       void main(){
         #include <logdepthbuf_fragment>
         vec3 col;
         if(bed.x>0.){
           vec4 f=texture2D(sedge,coord,-.61);
           float angle=abs(dot(normalize(cross(dFdx(point),dFdy(point))),normalize(point)));
           if(f.a*smoothstep(.061,.367,angle)<.416)discard;
           col=f.rgb/max(f.a,.37)*(.107+.883*sqrt(max(.0,bed.y)))*(bed.x>2.?bed.x-2.:bed.x);
         }else{
           vec2 q=site+(point.y+cameraPosition.y)*vec2(.83,.53);
           vec2 grainUV=mat2(.615,.417,-.417,.615)*q*vec2(.967,1.933);
           vec2 chips=textureGrad(sedge,vec2(.013,.516)+fract(grainUV)*.472,
             dFdx(grainUV)*.472,dFdy(grainUV)*.472).rg;
           vec4 n=texture2D(windmap,q*.291);
           vec4 pebble=texture2D(windmap,q*1.358);
           vec3 face=normalize(cross(dFdx(point),dFdy(point)));
           float sun=max(.0,dot(face,bankSun));
           if(bed.x< -1.5){
             // Foliated grey rock catches direct light on the upper plane.
             // The dark, wet basal band follows the lake's grade.
             float warmth=fract(-bed.x);
             vec3 rock=mix(vec3(.098,.095,.091),vec3(.274,.236,.183),warmth);
             float grain=sin(dot(q,vec2(76.,-96.))+bed.y*131.+11.73*n.b+14.63*pebble.g);
             float split=sin(q.x*47.-q.y*28.+bed.y*66.+9.*n.b+5.13*pebble.g+3.31*chips.y);
             rock*=(.487+.39*n.g+.273*pebble.b+.083*grain+.079*split+.868*chips.x);
             rock*=.809+.114*smoothstep(-.92,-.64,split)+.143*pebble.g;
             float wet=1.-smoothstep(.031,.099,bed.y+.032*(n.r-.5));
             float lichen=smoothstep(.59,.79,.72*n.b+.28*pebble.g)*(.35+.65*abs(face.y));
             col=mix(rock,vec3(.117,.129,.062),lichen)*(.58+.84*sun)*(1.-.59*wet);
           }else{

           if(bed.x<-.75&&bed.y<min(.127,.017+.104*n.g+.056*chips.g+.046*pebble.a))discard;
           col=mix(vec3(.072,.057,.034),vec3(.093,.111,.056),smoothstep(.21,.85,n.b))*(.38+n.g);
           col=mix(vec3(.152,.176,.067)*(.65+.58*pebble.b),col,
               smoothstep(.01,.283,bed.y+.083*(n.g-.5)));
           col*=.476+.246*pebble.a+1.48*chips.r;
           col+=vec3(.087,.065,.038)*smoothstep(.454,.68,chips.g);
           col*=(1.-.67*smoothstep(.27,1.,bed.y+.134*(n.g-.5)))*(.627+.817*sun);
           }
         }
         float lit=getShadowMask();
         gl_FragColor=vec4(col*bankLight*shade*mix(vec3(.39,.43,.513),vec3(1.),lit),1.);
         #include <tonemapping_fragment>
         #include <colorspace_fragment>
         #include <fog_fragment>
       }`
   })
   const baseSeed=seed
   function* create(b){
     // The player can switch ponds between two slices. Preserve the
     // same planting even when a later arrival completes first.
     let s=baseSeed^(b.name==='The Lake'?0:Math.floor(b.rings[0][0][1]*14713))
     const random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
     const p=[],uv=[],leaves=[],ids=[]
     const h=(x,z)=>(k.height?.(x,z)||0)-.135
     const reserved=b.name==='Harlem Meer'&&window.Landmarks?.davisCenter?.marshClearance||
       ((x,z,r)=>x< -1092&&x> -1312&&z> -6486&&z< -6133&&(
       window.Landmarks?.cherryHill?.landingClearance?.(x,z,r)||
       window.Landmarks?.hernshead?.landingClearance?.(x,z,r)))
     function pt(x,y,z,u,v,a,t){p.push(x,y,z);uv.push(u,v);leaves.push(a,t)}
     function quad(){const i=p.length/3;ids.push(i,i+1,i+2,i,i+2,i+3)}
     // Sample one joined cross-section at every change of direction.
     // The dry edge starts below the grass and the toe finishes below
     // the water. Adjacent lengths share their vertices, even on a bend.
     const eco=!!k.eco,{abs,cos,sin,hypot,max,min,ceil}=Math
     function sedge(X,y,Z,dx,dz,height,type,light){
       quad()
       for(const [s,t] of [[-1,0],[1,0],[1,1],[-1,1]])
         pt(X+dx*s+dz*t*.376,y+t*height*(1+.18*s),Z+dz*s-dx*t*.376,
           .5*(type%2+.5+s*.48),.5*(1-(type>>1)+.025+.95*t),light,t*height)
     }
     // Keep long stretches of open grass opposite the Pool willow. A few
     // larger ledges interrupt that line, with sedges growing in the gaps.
     // Use the actual wet edge, away from the timber walk and bespoke shore.
     function ledges(edge){
       for(const [x,z,size] of [[-1450,-8590,.89],[-1447,-8599,1.13],[-1439,-8610,.73],
           [-1411,-8627,.91],[-1476,-8543,.83],[-1488,-8548,.72]]){
         let dist=Infinity,loc
         for(const e of edge){
           const d=(e[0]-x)**2+(e[1]-z)**2
           if(d<dist){dist=d;loc=e}
         }
         if(dist>6)continue
         const [a,c,nx,nz]=loc
         for(let i=-2;i<=2;i++){
           const level=size*(.85+random()*.29),t=i*level*.99
           const r=level*(1-.29*abs(i)),p=r*(.25+.23*random())
           const X=a+nx*p+nz*t,Z=c+nz*p-nx*t
           if(!CityGeo.contains(b.rings[0],X,Z))continue
           slab(X,Z,nx,nz,r,.86*r)
           if(i%2===0)slab(X+.81*r*nx-.51*r*nz,Z+.81*r*nz+.51*r*nx,nx,nz,.47*r,.62*r)
           if(i===0||random()>.76)continue
           for(let n=0;n<5;n++){
             const d=t+.46*(random()-.5),v=.098+random()*.21
             const px=a+nx*v+nz*d,pz=c+nz*v-nx*d
             if(!CityGeo.contains(b.rings[0],px,pz))continue
             const size=.57+.55*random(),rot=n*2.396
             sedge(px,h(px,pz)-.071,pz,.48*size*cos(rot),.48*size*sin(rot),size,2+(n%2),.82+.46*random())
           }
         }
       }
     }
     // Low rushes and small schist toes on either side of the Dana
     // porches. Root each plant on the water side of the actual turn.
     // Leave a clear section opposite the middle pair of settees.
     function* meerBeds(edge){
       for(const [x,z,width,height] of [[-945,-9232.8,2.57,.728],[-939,-9232.27,2.55,.884],
         [-933.83,-9231.57,1.58,.607],[-926.49,-9230.72,1.91,.813],
         [-923.31,-9231.08,1.48,.672],[-918.82,-9235.38,1.87,.921],
         [-891.39,-9226.2,1.33,.698],[-889.3,-9227.88,2.07,.89],
         [-886.19,-9228.71,2.77,1.03],[-878.61,-9227.11,2.2,.735]]){
         let nearest=4,root
         for(const q of edge){
           const d=(q[0]-x)**2+(q[1]-z)**2
           if(d<nearest){nearest=d;root=q}
         }
         if(!root)continue
         const [a,d,nx,nz]=root,n=ceil((eco?4:9)*width)
         for(let i=0;i<n;i++){
           const t=(i+.91*random())/n*2-1,l=width*t
           const off=.117+.73*(1-t*t)*random(),X=a+nz*l+nx*off,Z=d-nx*l+nz*off
           if(!CityGeo.contains(b.rings[0],X,Z))continue
           if(!eco&&i%4===0){
             const r=.171+.243*random()
             slab(X,Z,nx,nz,r*.82,r*1.37)
             continue
           }
           const stature=height*(.676+.627*random())*(1-.41*abs(t)),u=random()*3.14
           for(let j=0;j<2;j++){
             const q=u+j*1.324,w=(.231+.34*stature)*(.81+.415*random())
             sedge(X,h(X,Z)-.061,Z,w*cos(q),w*sin(q),stature,j?2:1+i%3,.792+random()*.418)
           }
         }
         yield
       }
     }
     function slab(x,z,nx,nz,r,w){
       const j=p.length/3,N=5,yaw=random()*.67-.335,dx=nx*cos(yaw)+nz*sin(yaw),dz=nz*cos(yaw)-nx*sin(yaw)
       const level=h(x,z),rise=(.194+.36*random())*r+.027
       const type=-2-random(),slope=.37*random()-.19,bias=.13+random()*.18
       for(let i=0;i<N;i++){
         const a=6.28318*(i+.22*random())/N
         const u=r*(.8+.47*random())*cos(a),v=w*(.78+.49*random())*sin(a)
         const cap=.47+.409*random(),X=x+dx*u+dz*v,Z=z+dz*u-dx*v
         pt(X,h(X,Z)-.094,Z,0,0,type,-.094)
         const off=rise*(.47+.56*random())+slope*v
         pt(x+(X-x)*cap+dx*bias*r,level+off,z+(Z-z)*cap+dz*bias*r,0,0,type,off)
       }
       pt(x+dx*bias*r,level+rise,z+dz*bias*r,0,0,type,rise)
       // The two western landings provide their own detailed footings.
       // Retire only this slab after sampling so the rest of the shore
       // keeps its random sequence and all existing vertex indices.
       if(reserved(x,z,r)){p.length=3*j;uv.length=leaves.length=2*j;return}
       for(let i=0;i<N;i++){
         const a=j+2*i,b=j+2*((i+1)%N)
         ids.push(a,b,a+1,a+1,b,b+1,a+1,b+1,j+2*N)
       }
     }
     let northEdge
     for(const [j,R] of b.rings.entries()){
       const L=R.length
       let area=0
       for(let i=0;i<L;i++)area+=R[i][0]*R[(i+1)%L][1]-R[(i+1)%L][0]*R[i][1]
       const side=(j?-1:1)*Math.sign(area),edge=[]
       for(let i=0;i<L;i++){
         const [x,z]=R[i],[u,v]=R[(i+1)%L],len=hypot(u-x,v-z)
         if(len<.021)continue
         const n=ceil(len/(eco?2.63:1.315))
         for(let t=0;t<n;t++)edge.push([x+(u-x)*t/n,z+(v-z)*t/n,(z-v)*side/len,(u-x)*side/len])
       }
       const length=edge.length
       for(let i=0;i<length;i++){
         if(!(i%128))yield
         const [a,d,nx,nz]=edge[i],[,,px,pz]=edge[(i+length-1)%length]
         const dot=px*nx+pz*nz,inv=1/max(.92,1+dot)
         const xx=dot<-.68?nx:(px+nx)*inv,zz=dot<-.68?nz:(pz+nz)*inv
         const hollow=.57*sin(a*.23+d*.28)+.31*sin(a*.954-d*.097)+.38*cos(d*.166-a*.25)
         const jitter=.56*sin(a*4.66+d*2.19)+.45*cos(d*5.43-a*3.18)
         const off=.08+.072*jitter,w=.561+.181*hollow+.183*jitter
         const y=.059+.042*jitter+.009*hollow
         function lip(distance,up,t){
           const X=a+xx*distance,Z=d+zz*distance
           pt(X,h(X,Z)+up,Z,0,0,-1,t)
         }
         // Only the buried seam extends landward. No obstruction is
         // added to a shared path, dock or pedestrian surface.
         edge[i].start=p.length/3
         edge[i].hollow=hollow;edge[i].w=w
         lip(-.314-.162*jitter,-.065,0)
         lip(off,y,.22)
         if(!eco)lip(.67*w,.013+.032*jitter,.76)
         lip(w,-.088,1.)
       }
       for(let i=0;i<length;i++){
         if(!(i%47))yield
         const E=edge[i],F=edge[(i+1)%length],[a,d,nx,nz]=E,[end,f]=F
         const len=hypot(end-a,f-d),{hollow,w}=E
         if(b.shoreCut?.(a,d)||hypot(a+1074,d+6316)<32||hypot(a+918,d+6221)<91||hypot(a+849,d+6415)<56)continue
         for(let j=0;j<(eco?2:3);j++){
           const u=E.start+j,v=F.start+j
           ids.push(u,v,u+1,v,v+1,u+1)
         }
         if(eco)continue
         // Low seams of eroded schist. Ground the blocks on the water
         // side only. The mown sections alternate with exposed shelves.
         const seam=.49*cos(.386*a-.153*d)+.32*sin(.137*d-.452*a)-.394*hollow
         if(len>.28&&seam>-.038+random()*.52){
           const n=1+(seam>.52&&len>.71)
           for(let j=0;j<n;j++){
             const s=(j+.26+.471*random())/n,r=.084+.244*random()+.119*max(0,seam)
             const off=.078+r*.73+random()*.064
             const X=a+s*(end-a)+nx*off,Z=d+s*(f-d)+nz*off
             slab(X,Z,nx,nz,r,min(r*(1.19+.85*random()),.633*len))
             if(seam>.393&&r>.21){
               const k=(j%2?-.71:.717)*r
               slab(X+nx*r*.914+nz*k,Z+nz*r*.914-nx*k,nx,nz,r*.47,.59*r)
             }
           }
         }
         if(hollow<-.28+random()*.704)continue
         const num=ceil((1.05+random()*1.83)*len)
         for(let j=0;j<num;j++){
           const r=random(),off=.134+.61*random()*w
           const X=a+r*(end-a)+nx*off,Z=d+r*(f-d)+nz*off
           const height=(.293+random()*.509)*max(.53,.52+hollow),y=h(X,Z)-.061
           const type=random()<.39?1:1+Math.floor(3*random())
           for(let m=0;m<2;m++){
             const yaw=m*1.376+.53*random(),width=.116+.415*height
             const dx=width*(nx*cos(yaw)-nz*sin(yaw)),dz=width*(nz*cos(yaw)+nx*sin(yaw))
             const light=.783+.47*random()
             // Keep reeds out of the Loeb launch deck. Consume both
             // random draws first to preserve every other shoreline.
             if(X> -890&&X< -812&&Z> -6385&&Z< -6310&&window.Landmarks?.loebBoathouse?.maskFurniture?.(X,Z))continue
             if(reserved(X,Z,width))continue
             sedge(X,y,Z,dx,dz,height,type,light)
           }
         }
       }
       if(!eco&&!j&&b.name==='The Pool')ledges(edge)
       if(!j&&b.name==='Harlem Meer')northEdge=edge
     }
     if(northEdge)yield* meerBeds(northEdge)
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(p,3))
     g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
     g.setAttribute('leaf',new T.Float32BufferAttribute(leaves,2))
     g.setIndex(ids)
     yield
     g.computeBoundingSphere()
     const mesh=new T.Mesh(g,mat);mesh.receiveShadow=true
     return mesh
   }
   return {create,material:mat,dispose(){tex.dispose();mat.dispose()}}
 }
 window.CityPonds=function CityPonds(k,tidal,rainSurface='vec3 waterImpact(vec2 p,float d){return vec3(0.);}'){
   const {T,scene}=k,eco=!!k.eco
   if(!k.survey?.city||!T.DataTexture)return
   const group=new T.Group()
   group.name='Manhattan · lakes'
   const shared={
     surfaceY:{value:-90},reflection:{value:new T.Matrix4()},probe:{value:null},probeWeight:{value:0},
     solar:tidal.solar,sunTint:tidal.sunTint,power:tidal.power,bands:tidal.bands,wind:tidal.wind,
     pondLight:tidal.estuaryLight||{value:new T.Color(1,1,1)},pondAutumn:k.autumn||{value:0},
     dropTime:tidal.dropTime||k.time,rainRate:tidal.rainRate,waveClock:tidal.waveClock||k.time,
     clock:k.time||{value:0},lens:{value:new T.Vector4()}
   }
   const reflected=mirror(k,shared),size=new T.Vector2()
   function material(shore,level,name){
     const bow=name==='The Lake'&&window.Landmarks?.bowBridge?.waterGLSL
     const fleet=name==='Conservatory Water'&&window.KerbsRadio?.(k)
     const mirrorEnabled=k.lens?.target&&!new URLSearchParams(location.search).has('dryMirror')
     const tannin=name==='The Lake' ? .98 : name==='The Pool' ? .88 : name==='Reservoir' ? .04 : fleet ? .31 : .69
     const m=new T.ShaderMaterial({
       name:'Ponds / leaf light',fog:true,defines:reflected?{BRANCHES:1}:{},
       // One base program for ordinary pools. Keep the shelter flag local
       // to this material, like its shore field, elevation and tannin.
       uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),...shared,...fleet?.uniforms,shore:{value:shore.map},rect:{value:shore.rect},
         poolY:{value:level},tannin:{value:tannin},turtleBasin:{value:name==='Turtle Pond'}},
       vertexShader:`
        #include <common>
        #include <logdepthbuf_pars_vertex>
        #include <fog_pars_vertex>
        attribute vec3 grade;
        varying vec3 incident,plane;
        void main(){
          incident=position-cameraPosition;
          plane=grade;
          vec4 mvPosition=modelViewMatrix*vec4(position,1.);
          gl_Position=projectionMatrix*mvPosition;
          #include <logdepthbuf_vertex>
          #include <fog_vertex>
        }
       `,
       fragmentShader:`
        #include <common>
        #include <logdepthbuf_pars_fragment>
        #include <fog_pars_fragment>
        varying vec3 incident,plane;
        uniform sampler2D bands,shore;
        uniform vec4 lens,rect;
        ${fleet?'uniform vec4 sailPos[8],sailSet[8],sailTrack[10];':''}
        uniform vec3 solar,sunTint;
        uniform float power,wind,clock,poolY,tannin;
        uniform bool turtleBasin;
        uniform vec3 pondLight;
        uniform float waveClock,pondAutumn;
        ${rainSurface}
        #ifdef BRANCHES
          uniform sampler2D probe;
          uniform mat4 reflection;
          uniform float surfaceY,probeWeight;
        #endif
        void main(){
          #if defined(USE_LOGDEPTHBUF) && defined(USE_LOGDEPTHBUF_EXT)
            if(!(vFragDepth>1.))discard;
          #endif
          #include <logdepthbuf_fragment>
          vec3 ray=incident;
          // Exact centre-ray depth, including over the 16 m breaklines in
          // the DEM. This prevents skinny triangles registering as AO edges.
          #if defined(USE_LOGDEPTHBUF) && defined(USE_LOGDEPTHBUF_EXT)
            if(vIsPerspective>.5&&lens.x>0.){
              vec3 screen=vec3((gl_FragCoord.xy*lens.xy-1.)*lens.zw,-1.);
              vec3 dir=screen*mat3(viewMatrix);
              float height=dot(cameraPosition.xz,plane.xy)+plane.z-cameraPosition.y;
              float dist=height/(dir.y-dot(dir.xz,plane.xy));
              if(dist>0.&&dist<19000.){
                // Outside streamed tiles the coarse aerial underlay uses
                // MSAA centroid rather than centre depth. Draw in front of
                // its nearest subpixel sample, not just its centre.
                float pixel=lens.y*lens.w*dist;

                float offset=min(.013*dist,max(0.,pixel*.91-.028)/max(.058,abs(dir.y)));
                #ifndef BRANCHES
                  // The low-memory aerial underlay interpolates over 53 m
                  // cells and can slope inland below the surveyed bank.
                  offset+=2.9*smoothstep(345.,535.,dist)/max(.22,abs(dir.y));
                #endif
                gl_FragDepthEXT=log2(1.+dist-offset)*logDepthBufFC*.5;
                ray=dir*dist;
              }
            }
          #endif
          vec2 site=ray.xz+cameraPosition.xz;
          vec2 st=(site-rect.xy)*rect.zw;
          float bank=texture2D(shore,st).r*25.5;
          float t=waveClock,range=max(.001,length(ray));
          vec3 eye=-ray/range;
          const mat2 A=mat2(.462,.886,-.886,.462),B=mat2(-.82,.572,-.572,-.82);
          vec4 breeze=texture2D(bands,A*site/96.+t*vec2(.0021,.00043))-.5;
          vec4 fetch=texture2D(bands,B*site/289.+t*vec2(.0006,.0018))-.5;
          // Long sheltered reaches are nearly still. Short, separated
          // bands catch the breeze where the channel opens. Give the
          // short waves their own speed rather than stretching the arch.
          vec2 drift=.041*breeze.ba;
          vec4 rough=texture2D(bands,B*site/13.63+drift*.57+t*vec2(-.043,.003),-.32)-.5;
          vec4 fine=texture2D(bands,A*site/4.27+drift+t*vec2(.073,-.019),-.54)-.5;
          float sheltered=smoothstep(.13,8.8,bank);
          float fetchLight=smoothstep(-.264,.254,.875*breeze.b+.719*fetch.b+.263*rough.b);
          float chop=(.484+.739*fetchLight)*wind*mix(.432,1.,sheltered);
          ${bow?`
          // The banks close in on both sides of Bow Bridge. The exposed
          // Lake still catches the wind beyond the two sheltered channels.
          vec2 bowReach=(site+vec2(1074.05685,6315.58192))*vec2(.882,1.13);
          float lee=1.-smoothstep(14.,74.,length(bowReach));
          chop*=1.-lee*(.742-.51*smoothstep(1.,1.37,wind));
          `:''}
          ${!bow&&!fleet?`
          if(turtleBasin){
            // Short fetch under Vista Rock. Preserve the windier patch
            // at the east opening and the rain impacts below.
            float inlet=smoothstep(16.,55.,length(site+vec2(1086.,6810.)));
            chop*=mix(.128,.316,inlet)+.491*smoothstep(1.,1.37,wind);
          }
          `:''}
          vec2 slope=(rough.rg*B*.047+fine.rg*A*.045+.016*breeze.rg)*chop;
          vec4 comb=fine;
          #ifdef BRANCHES
            // Independent cross ripples keep the long wind rows from
            // converging into radial streaks when looking down from Bow.
            const mat2 C=mat2(.42,.908,-.908,.42);
            comb=texture2D(bands,(C*site)*vec2(.958,.578)+drift*1.8+t*vec2(-.141,.009),-.32)-.5;
            slope+=.038*chop*comb.rg*C;
          #endif
          vec3 impact=waterImpact(site,range);
          slope-=impact.xy*.115;
          vec3 N=normalize(vec3(slope.x,1.,slope.y));
          vec3 D=reflect(-eye,N);
          float skyY=max(0.,D.y),glance=clamp(eye.y,0.,1.);
          float fresnel=.043+.87*pow(1.-clamp(glance+.027+.52*dot(slope,eye.xz),0.,1.),4.63);
          vec3 sky=mix(vec3(.278,.337,.407),vec3(.073,.151,.299),pow(smoothstep(-.02,.84,skyY),.42));
          #ifdef NY_SKY_AVAILABLE
            sky=nySky(D,sky,2.69+1.68*chop);
          #else
            sky*=pondLight;
          #endif
          float sunny=max(0.,dot(D,solar));
          sky+=sunTint*power*.068*pow(sunny,12.);
          float shadow=texture2D(shore,st+solar.xz*rect.zw*11.).r*25.5;
          float light=mix(.31,1.,smoothstep(.34,8.8,shadow+1.47*breeze.r))*mix(.46,1.,smoothstep(.3,7.,bank));
          // Broken patches of leaf shadow and dissolved tannins, warmer in
          // the shallows. The water is optically deep a few metres off shore.
          float clear=clamp(.55+.65*fetch.b+.33*breeze.a+.16*rough.b,0.,1.);
          vec3 body=mix(vec3(.016,.055,.046),vec3(.036,.092,.083),clear);
          body=mix(body,mix(vec3(.034,.056,.014),vec3(.083,.121,.031),clear),tannin);
          // The apparent bottom slides behind the bank at a much smaller
          // angle than the incident ray. A thin silt shelf transitions to
          // submerged leaf matter, then to nearly opaque open water.
          float shelf=1.-smoothstep(.14,3.16,bank);
          if(shelf>0.&&range<64.){
            float path=(.09+.31*bank)/sqrt(.4375+.5625*glance*glance);
            vec2 foot=site-path*(eye.xz*.75+slope*1.32);
            vec4 bed=textureLod(bands,foot*.51,1.6+smoothstep(3.,19.,range)*2.2);
            float gravel=smoothstep(.23,.85,.61*bed.b+.39*bed.a);
            vec3 ochre=mix(vec3(.043,.051,.018),vec3(.147,.144,.067),gravel);
            body=mix(body,ochre*(.68+.37*bed.r+.21*rough.a),shelf*(1.-smoothstep(19.,63.,range)));
          }
          float ridge=clamp(.31*rough.a+.43*fine.r+.21*fine.g+.78*comb.r+.16*comb.g,-.68,.68);
          body*=pondLight*mix(.44,1.,light)*(.932+.175*rough.a+.271*fetch.r+.28*ridge*chop);
          // Fine pollen rafts break up the reflections in sheltered water.
          // Only the surveyed banks supply a nonzero shore term.
          float margin=1.-smoothstep(1.,4.4,bank);
          float scum=margin*smoothstep(.122,.385,breeze.b*.54+rough.a*.376+fine.r*.39);
          float canopy=1.-smoothstep(.03,.18,skyY-.021*breeze.g);
          vec3 leafTint=pondLight*mix(vec3(1.),vec3(1.82,.824,.504),pondAutumn);
          vec3 colour=mix(sky,leafTint*vec3(.065,.096,.050)*(.71+breeze.g),canopy*.83);
          // Cover flight views outside the local probe, and devices
            // without a reflection target. Trace the
            // reflected direction up to ~120 m in the shoreline field and
            // estimate where the ray clears the bank's uneven tree line.
            bool fallback=true;
            #ifdef BRANCHES
              fallback=probeWeight<=0.||abs(poolY-surfaceY)>=.06;
            #endif
            if(glance<.71&&fallback){
              vec2 across=normalize(D.xz+vec2(.0001,0.));
              float reach=max(.5,bank*.9);
              for(int j=0;j<4;j++){
                float gap=texture2D(shore,st+rect.zw*across*reach).r*25.5;
                reach+=max(0.,gap-1.2)*.94;
              }
              vec2 rim=site+across*reach;
              vec4 canopyTex=texture2D(bands,rim*.016)+texture2D(bands,rim*.147)*.32;
              float treeTop=4.1+9.*canopyTex.b;
              float height=D.y*(reach+7.)/max(.01,length(D.xz));
              float hit=1.-smoothstep(treeTop-2.8,treeTop+2.8,height);
              hit*=smoothstep(0.,.0001,rect.z);
              vec3 grove=vec3(.067,.106,.058)*(.47+.54*canopyTex.r+.49*rough.a);
              colour=mix(colour,grove*leafTint,hit*.927);
            }
          #ifdef BRANCHES
            if(probeWeight>0.&&abs(poolY-surfaceY)<.06){
              vec3 echo=D;
              vec4 screen=reflection*vec4(echo,0.);
              vec2 uv=screen.xy/max(.001,screen.w)*.5+.5;
              vec2 edge=min(uv,1.-uv);
              vec4 hit=textureLod(probe,uv,.085+.72*glance+.17*chop);
              float blend=smoothstep(0.,.05,min(edge.x,edge.y))*probeWeight;
              vec3 gap=mix(leafTint*vec3(.048,.075,.032),sky,smoothstep(-.012,.072,D.y));
              // Relight the compact silhouette every frame. Rebuilding its
              // geometry is unnecessary when a cloud front crosses a lake.
              vec3 ambient=mix(pondLight,leafTint,smoothstep(.003,.036,hit.g-max(hit.r,hit.b)));
              colour=mix(colour,gap*(1.-hit.a)+hit.rgb*ambient,blend);
            }
          #endif
          // Far reflections of the shore remain visible from steep angles.
          colour*=.83+.17*light;
          vec3 outRGB=mix(body,colour*vec3(.83,.879,.802),fresnel);
          outRGB=mix(outRGB,pondLight*vec3(.12,.148,.041)*(.66+light*.54),scum*.73);
          float spread=min(.19,.47*fwidth(ridge));
          float fleck=smoothstep(.305-spread,.534+spread,ridge);
          outRGB+=pondLight*(vec3(.042,.051,.046)*fleck*light*chop+vec3(.121,.146,.162)*impact.z);
          float shine=max(0.,dot(normalize(eye+solar),N));
          float r=.028+.047*smoothstep(9.,217.,range)+.019*chop;
          float q=1.+(r*r-1.)*shine*shine;
          outRGB+=light*sunTint*power*.0039*r*r/(.35+glance)/max(q*q,.000005);
          float pondCoverage=1.;
          ${bow||fleet?`
          // The bridge and model boats evaluate their iron, cloth, foam
          // and sandstone in daylight units. Keep the water and reflected
          // silhouette in that basis until their coverage has been mixed.
          vec3 daylightBasis=max(pondLight,vec3(.007));
          outRGB/=daylightBasis;
          body/=daylightBasis;
          ${bow?bow(mirrorEnabled):window.KerbsRadio.ripple(mirrorEnabled)}
          outRGB*=daylightBasis;
          `:''}
          ${name==='The Lake'&&window.Landmarks?.cherryHill?`
          // Light falls off under the edge of the deck, close enough
          // that the skyline projection cannot see the wet timbers.
          vec2 cove=site-vec2(${dockX},${dockZ});
          if(dot(cove,cove)<17.){
            vec2 dock=mat2(.994254,-.107048,.107048,.994254)*cove;
            vec2 edge=abs(dock+vec2(0.,.063))-vec2(1.725,1.704);
            float under=length(max(vec2(0.),edge));
            float gap=under+.042*ridge+.014*rough.b;
            float shade=.442*(1.-smoothstep(.0,.317,gap))+.166*(1.-smoothstep(.015,1.27,gap));
            outRGB*=1.-shade;
          }
          `:''}
          // Preserve texture inside the analytically traced bridge and
          // sail silhouettes. All ripple bands are fixed to world space.
          outRGB*=1.+clamp(.34*ridge*chop+.066*breeze.a,-.32,.32);
          gl_FragColor=vec4(outRGB,pondCoverage);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          #include <fog_fragment>
        }
       `
     })
     k.skyProbe?.(m)
     m.userData.noShadow=true
     m.onBeforeRender=(renderer,scene,camera)=>{
       const p=camera.projectionMatrixInverse.elements,target=renderer.getRenderTarget()
       if(target)size.set(target.width,target.height)
       else renderer.getDrawingBufferSize(size)
       shared.lens.value.set(2/size.x,2/size.y,p[0],p[5])
     }
     return m
   }
   let detail,painting
   function paint(){
     const next=(painting??=banks(k,tidal.bands)).next()
     if(next.done){detail=next.value;painting=null}
   }
   function advance(b){
     // The old synchronous assembly pushed a full-length shoreline,
     // texture and vertex upload into the same frame as the district.
     const until=performance.now()+(eco?.64:.94)
     do{
       if(!detail){paint();continue}
       const next=(b.job??=detail.create(b)).next()
       if(next.done){
         b.job=null
         b.fringe=next.value;b.fringe.name='Reeds / '+b.name
         group.add(b.fringe)
         break
       }
     }while(performance.now()<until)
   }
   const bodies=[],fallback=blank(T),stream=material(fallback,-10)
   function mesh(name,node,m,geometry){
     const o=new T.Mesh(geometry,m)
     o.name=name;o.renderOrder=354;o.matrixAutoUpdate=false;node.add(o)
     return o
   }
   const ground=()=>k.height||(()=>0)
   const levels=[9.62,13.63,35.11,15.32,17.07,30.35,4.03,9.15]
   for(const [name,x,z,data] of basins){
     const rings=name==='Conservatory Water'?[window.CityPonds.kerbsRing()]:unpack(x,z,data),box=CityGeo.bbox(rings[0])
     const vec=rings.map(r=>r.map(([u,v])=>new T.Vector2(u,v)))
     const ids=T.ShapeUtils.triangulateShape(vec[0],vec.slice(1)).flat()
     const level=(k.height?levels[bodies.length]:0)-.135
     bodies.push({name,box,rings,points:rings.flat(),ids,level,mesh:null,shore:null})
   }
   function surface(b){
     // Leave entity creation and GPU upload to the usual visibility
     // pass. Only the relief vertices and 2 m distance grid are cached.
     if(!b.geometry||b.profile!==k.height){
       const g=geometry(T,ground(),b.points,b.ids,-.135)
       b.geometry?.dispose();b.geometry=g;b.profile=k.height
       if(b.mesh)b.mesh.geometry=g
     }
     b.shore??=shoreMap(T,b.rings,b.box,eco)
   }
   function show(b){
     if(!b.mesh||b.profile!==k.height)surface(b)
     if(!b.mesh)b.mesh=mesh('Water / '+b.name,group,material(b.shore,b.level,b.name),b.geometry)
     b.mesh.visible=true
   }
   let idle
   function prepareReflection(compile){
     const link=reflected?.prepare(compile)
     // The first jump across the park can reveal all eight outlines in
     // one tick. Use genuine browser idle time behind the loading screen,
     // at most one outline per slice. Never wait on the CPU work.
     if(window.requestIdleCallback&&k.height&&!idle&&!window.walk){
       const pending=bodies.filter(b=>!b.geometry),until=performance.now()+4500
       function more(deadline){
         idle=0
         if(window.walk||performance.now()>until)return
         if(deadline.timeRemaining()>9){
           const b=pending.pop()
           if(b&&!b.geometry)surface(b)
         }
         if(pending.length)idle=window.requestIdleCallback(more)
       }
       if(pending.length)idle=window.requestIdleCallback(more)
     }
     return link
   }
   // Small channels use the actual per-cell triangles, including the
   // clipping at both Drives. A single field spans all water levels.
   let local
   function ravine(q){
     if(local)return local
     const rings=unpack(-1340,-8920,q.data)
     const shore=shoreMap(T,rings,q.box,eco,eco?2:1)
     const pools=q.levels.map(level=>({box:q.box,rings,level,material:material(shore,level,'The Loch')}))
     return local={q,pools,shore,rings:[rings[0]],shoreCut:q.shoreCut,name:'The Loch'}
   }
   function tile(c,points,ids,offset){
     const p=[],I=[]
     const tributary=k.height?.woods&&c.x>=-1440&&c.x<=-1120&&c.z>=-8960&&c.z<=-8640&&window.CityNorthWoods?.loch
     let split
     const memorial=k.world?.marks?.places?.find(site=>site.name==='memorial')
     for(let j=0;j<points.length;j+=2)p.push([c.x+points[j]*.01,c.z+points[j+1]*.01])
     for(let i=0;i<ids.length;i+=3){
       const [a,b,d]=[p[ids[i]],p[ids[i+1]],p[ids[i+2]]]
       const x=(a[0]+b[0]+d[0])/3,z=(a[1]+b[1]+d[1])/3
       // The Memorial's recessed basins supply their own water at every
       // detail level. A duplicate hydrography triangle can move above
       // either waterfall as the flight camera's depth bias increases.
       if(memorial?.p?.basin&&Math.abs(x-memorial.b.x)<115&&Math.abs(z-memorial.b.z)<115&&memorial.p.basin(...memorial.toLocal(x,z)))continue
       // Central Garden has a transparent surface over a submerged
       // swimming circuit. Both it and the basin floor exist in every LOD.
       if(Math.abs(x+598.6164)<11&&Math.abs(z+5574.813)<13&&window.Landmarks?.seaLions?.basin?.(x,z))continue
       // Large lakes have a single uncut mesh. Do not draw a duplicate
       // whenever a matching cell streams in, even at clipped tile edges.
       if(bodies.some(({box:[u,v,U,V],rings})=>x>=u-.016&&x<=U+.016&&z>=v-.016&&z<=V+.016&&CityGeo.contains(rings[0],x,z)&&!rings.some((r,j)=>j&&CityGeo.contains(r,x,z))))continue
       if(tributary&&x>=-1337&&x<=-1132&&z>=-8916&&z<=-8648){
         const j=tributary.index(x,z)
         const section=(split??=[])[j]??=[]
         section.push(ids[i],ids[i+1],ids[i+2])
         continue
       }
       I.push(ids[i],ids[i+1],ids[i+2])
     }
     if(split)split.forEach((I,i)=>{
       const b=ravine(tributary).pools[i]
       mesh('Water / The Loch '+c.id,c.group,b.material,geometry(T,ground(),p,I,offset))
     })
     if(I.length)mesh('Water / '+c.id,c.group,stream,geometry(T,ground(),p,I,offset))
   }
   scene.add(group)
   let catalog,gapstow,reservoir
   function update(time,eye){
     let nearest=null,min=360**2,job=null,closest=Infinity
     const list=k.world?.marks?.places
     if(list&&catalog!==list){
       catalog=list
       gapstow=list.find(o=>o.name==='gapstow')
       reservoir=list.find(o=>o.name==='reservoir')
     }
     let made=false,later,far=Infinity
     for(const b of bodies){
       const [u,v,U,V]=b.box
       const d=Math.max(u-eye.x,0,eye.x-U)**2+Math.max(v-eye.z,0,eye.z-V)**2
       const id=b.name==='The Pond'?'gapstow':b.name==='Reservoir'?'reservoir':null
       const custom=id==='gapstow'?gapstow:id==='reservoir'?reservoir:null
       // The hand-built Gapstow and Reservoir water includes a bridge
       // reflection and a plume. Give it priority in the detailed views.
       const overlay=custom?.group?.visible&&custom.current>=0&&custom.current<2
       if(b.fringe)b.fringe.visible=false
       if(d>3300**2||overlay){if(b.mesh)b.mesh.visible=false;continue}
       // A first visit on foot used to clip and triangulate all eight
       // surfaces at once. Survey the active foreground immediately and
       // admit at most one distant outline per tick. Keep the full
       // high-altitude view intact and let offline checks run in one pass.
       if(!b.mesh&&k.renderer&&d>360**2&&eye.y-b.level<100){
         if(d<far){far=d;later=b}
         continue
       }
       if(!b.mesh)made=true
       show(b)
       if(d<(eco?83:149)**2&&eye.y-b.level<(eco?39:78)&&b.name!=='Conservatory Water'&&!id){
         if(b.fringe)b.fringe.visible=true
         else if(d<closest){job=b;closest=d}
       }
       if(d<min){nearest=b;min=d}
     }
     if(later&&!made)show(later)
     if(local){
       const {q,rings}=local,d=q.nearest(eye,rings[0])
       if(d<min&&d<99**2)nearest=local.pools[q.index(eye.x,eye.z)]
       const draw=d<(eco?83:149)**2&&eye.y<(eco?46:85)
       if(draw&&!local.fringe&&d<closest)job=local
       if(local.fringe)local.fringe.visible=draw
     }
     if(job)advance(job)
     reflected?.update(time,eye,nearest)
   }
   function dispose(){
     if(idle)window.cancelIdleCallback?.(idle)
     for(const b of bodies){
       b.fringe?.geometry.dispose();b.mesh?.material.dispose();b.geometry?.dispose();b.shore?.map.dispose()
     }
     if(local){
       local.fringe?.geometry.dispose()
       local.shore.map.dispose()
       for(const b of local.pools)b.material.dispose()
     }
     group.removeFromParent();group.clear()
     detail?.dispose();reflected?.dispose();fallback.map.dispose();stream.dispose()
   }
   // The surveyed tidal inlet uses the same brushwork and lighting as
   // the inland banks. One atlas and one program live for this city.
   function bankMaterial(){
     while(!detail)paint()
     return detail.material
   }
   return {tile,update,dispose,bodies,bankMaterial,prepareReflection,stats:reflected?.stat}
 }
 // The model yacht, shore coping and pond must share a single survey ring.
 let kerbs
 window.CityPonds.kerbsRing=()=>kerbs||=unpack(...basins.find(q=>q[0]==='Conservatory Water').slice(1))[0]
})()

