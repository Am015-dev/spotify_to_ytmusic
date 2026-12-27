#!/usr/bin/env python3
"""Tiles of the added boxes, read from public tile pictures. Writes ../game/src/exp-data.js.
hill = tie-breaker hill, vin = vineyard, split = one side shared by two pieces (1 = side 1 by both towns, 2 = side 1 by both fields), own = our own face (the published one is not public). cir = circus ring, acr = acrobat spots: all faces of set ci are our own, only the counts are published.
Line: id | set | name | copies | edges NESW | towns | roads | fields | flags. Sides 0..3 = N,E,S,W; halves 0..7 clockwise from the NW corner.
Towns "01p" = sides 0 and 1 with a banner, "02pp" two banners; roads "23"; fields "4567" or "in01" = no half edge, touches towns 0 and 1."""
import json, os
T = '''
WY_t03|wy|Two towns (banner)|1|CCFC|3 01p||45|lady=0
WY_Ccc_l|wy|Three-sided town with a lady|1|CCCF|012||67|lady=0
WY_Cccp_g|wy|Three-sided town and a magic gate (banner)|1|CCCF|012p||67|gate=1
WY_CccM_w|wy|Priory inside a town, wyrm mark|1|CCCF|012||67|mon=1 min=1 wyr=1
WY_CcFF_l|wy|Corner town between two fields, a lady|1|CCFF|01||45 67|lady=0
WY_Cc_w|wy|Corner town, wyrm mark|1|CCFF|01||4567|wyr=1
WY_Cc_l|wy|Corner town with a lady|1|CCFF|01||4567|lady=0
WY_CC_v|wy|Two town edges by a fire hill|1|CCFF|0 1||4567|vol=1
WY_CcRr_l|wy|Corner town with a lady, bending road|1|CCRR|01|23|47 56|lady=0
WY_CcRr_g|wy|Corner town, bending road, magic gate|1|CCRR|01|23|47 56|gate=1
WY_CFcp_w|wy|Town band, wyrm mark (banner)|1|CFCF|02p||23 67|wyr=1
WY_C_w|wy|Town edge, wyrm mark|1|CFFF|0||234567|wyr=1
WY_C_v|wy|Town edge by a fire hill|1|CFFF|0||234567|vol=1
WY_RrC_w|wy|Town edge, bend south to west, wyrm mark|1|CFRR|0|23|2347 56|wyr=1
WY_RrC_g|wy|Town edge, bend south to west, magic gate|1|CFRR|0|23|2347 56|gate=1
WY_CRcR_w|wy|Town band over a tunnel road, wyrm mark|1|CRCR|02|13|23 67|wyr=1 tunnel=1
WY_CRr_w|wy|Town edge, bend east to south, wyrm mark|1|CRRF|0|12|2567 34|wyr=1
WY_CRr_g|wy|Town edge, bend east to south, magic gate|1|CRRF|0|12|2567 34|gate=1
WY_CRRR_l|wy|Town edge with a lady over a junction|1|CRRR|0|1 2 3|27 34 56|lady=0
WY_F_v|wy|Fire hill|1|FFFF|||01234567|vol=1
WY_R_v|wy|Road to a fire hill|1|FFFR||3|01234567|vol=1
WY_Rr_w|wy|Bend in the road, wyrm mark|2|FFRR||23|012347 56|wyr=1
WY_Rr_v|wy|Bend round a fire hill|1|FFRR||23|012347 56|vol=1
WY_RFr_w|wy|Straight road, wyrm mark|1|FRFR||13|0127 3456|wyr=1
WY_RFr_v|wy|Straight road past a fire hill|1|FRFR||13|0127 3456|vol=1
WY_LRRR_w|wy|Priory at three roads, wyrm mark|1|FRRR||1 2 3|0127 34 56|mon=1 wyr=1
WY_RRR_w|wy|Three-way junction, wyrm mark|1|FRRR||1 2 3|0127 34 56|wyr=1
WY_RRR_g|wy|Three-way junction, magic gate|1|FRRR||1 2 3|0127 34 56|gate=1
WY_RrRr_g|wy|Two bends and a magic gate|1|RRRR||03 12|07 1256 34|gate=1
KR_CcCc|kr|Two towns cross, one over the other|1|CCCC|13 02||in01 in01 in01 in01|over=0
KR_CcRR|kr|Corner town with two lanes to its gates|1|CCRR|01|2 3|4 5 6 7|
KR_LC|kr|Priory below a town edge|1|CFFF|0||234567|mon=1
KR_CR|kr|Town edge with a lane from the west|1|CFFR|0|3|23456 7|
KR_CRRr|kr|Lane to a town gate and a bend|1|CRRR|0|3 12|256 34 7|
TW_CccCp|tw|Town of three sides and an edge (banner), tower base|1|CCCC|013p 2||in01|base=c0
TW_CccR|tw|Town gate, tower base|1|CCCR|012|3|6 7|base=c0
TW_Cc|tw|Corner town, tower base in the field|1|CCFF|01||4567|base=f0
TW_CC|tw|Two town edges, tower base|1|CCFF|0 1||4567|base=f0
TW_CcRF|tw|Corner town, lane from the south, tower base|1|CCRF|01|2|4 5 67|base=c0
TW_C|tw|Town edge, tower base|2|CFFF|0||234567|base=f0
TW_CFR|tw|Tower base at a town gate|1|CFRF|0|2|234 567|base=m
TW_RrC|tw|Town edge and a bend, tower base|1|CFRR|0|23|2347 56|base=f0
TW_CRcR|tw|Road bridge over a town, tower base|1|CRCR|02|13|2 3 6 7|base=c0
TW_CRCR|tw|Road between two town edges, tower base|1|CRCR|0 2|13|27 36|base=c0
TW_CRr|tw|Road touching a town edge, tower base|1|CRFR|0|13|2 3456 7|base=f1 touch=1
TW_F|tw|Tower base in the fields|1|FFFF|||01234567|base=m
TW_L|tw|Priory and tower base|1|FFFF|||01234567|mon=1 base=f0
TW_RR|tw|Two lanes meet at a tower base|1|FFRR||2 3|012347 56|base=m
TW_RRR|tw|Three lanes meet at a tower base|1|RRFR||0 1 3|07 12 3456|base=m
TW_RrRr|tw|Two bends, tower base|1|RRRR||03 12|07 1256 34|base=f1
TW_RRRR|tw|Four lanes meet at a tower base|1|RRRR||0 1 2 3|07 12 34 56|base=m
AB_Cccc_pp|ab|Great town (two banners)|1|CCCC|0123pp|||
AB_CcCcp|ab|Two towns cross, the wall bridge bears a banner|1|CCCC|02p 13||in01 in01 in01 in01|over=0
AB_CcCp|ab|Town band and a wall bridge from the east (banner)|1|CCCF|02 1p||67t01 in01 in01|over=1
AB_CCRR|ab|Two town edges, each with a lane to its gate|1|CCRR|0 1|3 2|7 56t01 4|
AB_Cp|ab|Wide town (banner), three fields apart|1|CFFF|0p||23 45 67|wide=1
AB_CR|ab|Town edge with a lane from the west|1|CFFR|0|3|23456 7|
AB_CRr|ab|Road touching a town, bending south|1|CFRR|0|23|7 234 56|touch=1
AB_CRcRp|ab|Town band (banner), the road goes under it|1|CRCR|02p|13|67 2 3|halft=1
AB_CrR|ab|Road from the east touching a town, bending south|1|CRRF|0|12|2 34 567|touch=1
AB_R|ab|Lane to a lone house|1|FFFR||3|01234567|
AB_RRR|ab|Three roads round a well|1|FRRR||123|0127 34 56|well=1
AB_LRRRR|ab|Priory at four roads|1|RRRR||0 1 2 3|07 12 34 56|mon=1
SP_Cccc_b|sp|Bazaar inside a great town|2|CCCC|0123|||baz=1
SP_CCCR|sp|Three town edges, a lane to the south gate|1|CCCR|0 1 2|3|7t012 6|
SP_CFc_b|sp|Bazaar inside a town band|1|FCFC|13||01 45|baz=1
SP_CFcM|sp|Priory inside a town band|1|FCFC|13||01 45|mon=1 min=1
SP_CFR_b|sp|Town edge, lane to a bazaar|1|CFRF|0|2|234567|baz=1
SP_CFRFx|sp|Slanting town, lane to its wall|1|CFRF|0|2|23 4 567|slant=1
SP_F_b|sp|Bazaar in the fields|1|FFFF|||01234567|baz=1
SP_t03|sp|A road that ends here, bazaar, tavern|1|FFRF||2|01234567|baz=1 inn=0
SP_RFR_b|sp|Two roads meet at a bazaar|1|RFRF||0 2|1234 0567|baz=1
SP_RFrM|sp|Priory above a straight road|1|FRFR||13|0127 3456|mon=1 side=1
HI_CfCf_v|hi|Two towns back to back, vineyard|1|FCFC|1 3||01 45|vin=1
HI_CRc_v|hi|Road from a town gate past a vineyard|1|FRCC|2 3|1|012 3|vin=1
HI_RrC_h|hi|Town edge, bend north to east, hill|1|RRFC|3|01|0345 12|hill=1
HI_RxR_h|hi|Road through a hamlet, hill|1|RFRF||0 2|1234 0567|hill=1
HI_LCRr|hi|Priory between a town and a bend|1|CRRF|0|12|2567 34|mon=1
HI_CcSp_v|hi|Two towns share one side, vineyard|1|CCCF|01 2||67|vin=1 split=1
HI_FcSp_v|hi|Two fields share one side, vineyard|1|FFFC|3||012 345|vin=1 split=2
HI_t05|hi|Town edge, vineyard|1|CFFF|0||234 567|vin=1 split=2
HI_Cc_h|hi|Corner town by a hill|1|CCFF|01||4567|hill=1 own=1
HI_CFc_h|hi|Two town edges with a hill between|1|CFCF|0 2||2367|hill=1 own=1
HI_t06|hi|Two towns, vineyard|1|CCCF|01 2||67|vin=1 split=1
HI_t07|hi|Town edge, a road that ends here, hill|1|CFRF|0|2|234 567|hill=1
HI_t10|hi|Two roads, hill|1|FFRR||2 3|012347 56|hill=1
HI_t11|hi|Two roads, vineyard|1|FRRR||13 2|0127 3456|vin=1
HI_t12|hi|Two towns, hill|1|CFFC|0 3||2345|hill=1
HI_t13|hi|Corner town, vineyard|1|CFFC|03||2345|vin=1
HI_t14|hi|Two roads, priory|1|RRRF||01 2|12 034567|mon=1
CI_C|ci|Ring by a town edge|1|CFFF|0||234567|cir=1
CI_t04|ci|Town edge, a road that ends here, circus ring|1|CFRF|0|2|234 567|cir=1
CI_CFc|ci|Ring between two towns|1|CFCF|0 2||23 67|cir=1
CI_t06|ci|Corner town, a bending road, circus ring|1|CRRC|03|1 2|34 25|cir=1
CI_CFR|ci|Road from a ring by a town edge|1|CFRF|0|2|234 567|cir=1
CI_t07|ci|Two towns, a road that ends here, circus ring|1|CRFC|3 0|1|345 2|cir=1
CI_t13|ci|A bending road, acrobats|1|FFRR||23|012347 56|acr=1
CI_CRFR|ci|Town edge, roads from both sides to the ring|1|CRFR|0|1 3|2 3456 7|cir=1
CI_R|ci|A road ends at the ring|1|FFRF||2|01234567|cir=1
CI_RR|ci|Two roads meet at the ring|1|FFRR||2 3|012347 56|cir=1
CI_RFR|ci|A road runs into the ring from both sides|1|FRFR||1 3|0127 3456|cir=1
CI_RRR|ci|Three roads meet at the ring|1|FRRR||1 2 3|0127 34 56|cir=1
CI_aF|ci|Acrobats in the fields|1|FFFF|||01234567|acr=1
CI_aR|ci|A road ends at the acrobats|1|FFRF||2|01234567|acr=1
CI_aRR|ci|Two roads end at the acrobats|1|FFRR||2 3|012347 56|acr=1
CI_aRFR|ci|A road runs into the acrobats from both sides|1|FRFR||1 3|0127 3456|acr=1
CI_aRRR|ci|Three roads end at the acrobats|1|FRRR||1 2 3|0127 34 56|acr=1
CI_t19|ci|Town edge, a road that ends here, circus ring|1|CFFR|0|3|23456 7|cir=1
SG_Cc|sg|Besieged corner town|1|CCFF|01||4567|siege=1
SG_CcRr|sg|Besieged corner town, bending road|1|CCRR|01|23|47 56|siege=1
SG_C|sg|Besieged town edge|1|CFFF|0||234567|siege=1
SG_CRR|sg|Besieged town edge over a road|1|CRFR|0|13|27 3456|siege=1
SK_CcR|sk|Camp before a corner town, road to its gate|1|CCRF|01|2|4 567|siege=1
SK_Ccc|sk|Camp before a town of three sides|1|CCFC|013||45|siege=1
SK_CRr|sk|Camp at a town edge, bend south to west|1|CFRR|0|23|2347 56|siege=1
SK_CFR|sk|Camp at a town edge, road to its gate|1|CFRF|0|2|234 567|siege=1
SK_CcR2|sk|Camp at a corner town, road to its other gate|1|CCFR|01|3|456 7|siege=1
SK_CRr2|sk|Camp at a town edge, bend east to south|1|CRRF|0|12|2567 34|siege=1
SH_C|sh|Shrine below a town edge|1|CFFF|0||234567|mon=1 shr=1
SH_CR|sh|Shrine between a town edge and a road|1|CFRF|0|2|234567|mon=1 shr=1
SH_F|sh|Shrine in the fields|1|FFFF|||01234567|mon=1 shr=1
SH_R|sh|Shrine at the end of a road|1|FFRF||2|01234567|mon=1 shr=1
SH_RR|sh|Shrine between two roads|1|RFRF||0 2|1234 0567|mon=1 shr=1
FE_CcCc|fe|Two corner towns, a strip of field, fireworks|1|CCCC|01 23||in01|fes=1
FE_CcCF|fe|Town band beside a town edge, fireworks|1|CCCF|02 1||67 in01|fes=1
FE_CR|fe|Town edge, road west from its gate, fireworks|1|CFFR|0|3|23456 7|fes=1
FE_CFR|fe|Town edge, road south from its gate, fireworks|1|CFRF|0|2|234 567|fes=1
FE_CRr|fe|Town edge, bend south to west, fireworks|1|CFRR|0|23|2347 56|fes=1
FE_CRCR|fe|Crossroads between two towns, fireworks|1|CRCR|0 2|1 3|2 3 6 7|fes=1
FE_t05|fe|Town edge, a road that ends here, fireworks|1|FCRF|1|2|014567|fes=1
FE_CRr2|fe|Town edge, bend east to south, fireworks|1|CRRF|0|12|2567 34|fes=1
FE_LRR|fe|Priory at two roads, fireworks|1|FFRR||2 3|012347 56|mon=1 fes=1
FE_RrRr|fe|Two bends, fireworks|1|RRRR||01 23|12 0347 56|fes=1
CS_CC_s|cs|Two town edges, shield sign|1|CCFF|0 1||4567|sign=s
CS_Cc_s|cs|Corner town, shield sign|1|CCFF|01||4567|sign=s
CS_CRr_f|cs|Town edge, bending road, fork sign|1|CFRR|0|23|2347 56|sign=f
CS_CR_f|cs|Town edge, a road ends at the fork sign|1|CRFF|0|1|234567|sign=f
CS_Rr_c|cs|Bend in the road, club sign|1|FFRR||23|012347 56|sign=c
CS_RRR_c|cs|Three roads meet, club sign|1|RFRR||0 2 3|1234 56 07|sign=c
C2_CR_f|c2|Town edge, a road ends at the fork sign|1|CFRF|0|2|234567|sign=f
C2_CRR_f|c2|Town edge, two roads end at the fork sign|1|CRFR|0|1 3|27 3456|sign=f
C2_CC_s|c2|Two town edges, shield sign between|1|CFCF|0 2||23 67|sign=s
C2_t02|c2|Three roads|1|RRRR||23 0 1|0347 12 56|sign=c
C2_RRr_c|c2|A road to the club sign, a bend beside it|1|FRRR||1 23|0127 34 56|sign=c
C2_CcCc_s|c2|Two corner towns, shield sign between|1|CCCC|01 23|||sign=s
PL_t06|pl|Corner town, fever house|1|FCCF|12||0167|fev=1
PL_CC|pl|Two town edges, fever house|1|CCFF|0 1||4567|fev=1
PL_CCRR|pl|Two town edges, a road to each, fever house|1|RCCR|1 2|0 3|07t01 1 6|fev=1
PL_RCR|pl|Road to a town gate, a bridge over it, fever house|1|RCFR|1|3 0|07 1 456|fev=1
PL_Rr|pl|Bend in the road, fever house|1|FFRR||23|012347 56|fev=1
PL_RRRR|pl|Crossroads, fever house|1|RRRR||0 1 2 3|07 12 34 56|fev=1
FL_F6|fl|Glider hill, wind to the west|1|FFFF|||01234567|dir=6
FL_F7|fl|Glider hill, wind to the northwest|1|FFFF|||01234567|dir=7
FL_R4|fl|Straight road, glider south|1|RFRF||02|1234 0567|dir=4
FL_R5|fl|Straight road, glider southwest|1|RFRF||02|1234 0567|dir=5
FL_r4|fl|Bend in the road, glider south|1|FRRF||12|012567 34|dir=4
FL_r7|fl|Bend in the road, glider northwest|1|FRRF||12|012567 34|dir=7
FL_r2|fl|Bend in the road, glider east|1|FRRF||12|012567 34|dir=2
FL_R6|fl|Straight road, glider west|1|RFRF||02|1234 0567|dir=6
FR_CRRR|fr|Town edge, three roads to a ferry lake|3|CRRR|0|1 2 3|27 34 56|lakef=1
FR_RRR|fr|Three roads to a ferry lake|4|FRRR||1 2 3|0127 34 56|lakef=1
FR_RRRR|fr|Four roads to a ferry lake|1|RRRR||0 1 2 3|07 12 34 56|lakef=1
GO_LCc|go|Priory by a corner town, gold|1|CCFF|01||4567|mon=1 gold=1
GO_RCRC|go|Road bridge over a town band, gold|1|RCRC|13|02|0 1 4 5|gold=1
GO_LCcRr|go|Priory by a corner town, bending road, gold|1|CCRR|01|23|47 56|mon=1 gold=1
GO_CcRr|go|Corner town, bending road, gold|1|CCRR|01|23|47 56|gold=1
GO_LRrRr|go|Priory between two bends, gold|1|RRRR||01 23|12 0347 56|mon=1 gold=1
GO_RrRr|go|Two bends, gold|1|RRRR||03 12|07 1256 34|gold=1
GO_RRx|go|Road bridge over a road, gold|1|RRRR||02 13|07 12 34 56|gold=1
GO_LRr|go|Priory by a bend, gold|1|FRRF||12|012567 34|mon=1 gold=1
MG_CCRr|mg|Two town edges, bending road, spell sign|1|CCRR|0 1|23|47 56|mag=1
MG_CRRr|mg|Road from a town gate, a bend, spell sign|1|CRRR|0|1 23|2 347 56|mag=1
MG_CccR|mg|Town of three sides, road to its gate, spell sign|1|CRCC|023|1|2 3|mag=1
MG_CCCR|mg|Three town edges, road to a gate, spell sign|1|CCRC|0 1 3|2|4 5t012|mag=1
MG_CRcR|mg|Town band, a road to each side, spell sign|1|CRCR|02|1 3|2 3 6 7|mag=1
MG_CcRr|mg|Corner town, bending road, spell sign|1|CCRR|01|23|47 56|mag=1
MG_CRRR|mg|Town edge, three roads meet, spell sign|1|CRRR|0|1 2 3|27 34 56|mag=1
MG_CFC|mg|Two town edges, spell sign|1|CFCF|0 2||2367|mag=1
RB_Rr|rb|Bend in the road, money bag|2|FFRR||23|012347 56|bag=1
RB_RRR|rb|Three roads meet, money bag|1|FRRR||1 2 3|0127 34 56|bag=1
RB_CFc|rb|Town band, money bag|1|CFCF|02||23 67|bag=1
RB_RFR|rb|Straight road, money bag|2|RFRF||02|1234 0567|bag=1
RB_CRr|rb|Town edge, bending road, money bag|1|CRRF|0|12|2567 34|bag=1
RB_C|rb|Town edge, money bag|1|CFFF|0||234567|bag=1
WR_Rr|wr|Bend in the road, great wind rose|1|FFRR||23|012347 56|rose=5
WR_CR|wr|Road to a town gate, wind rose|1|FCFR|1|3|017 456|rose=5
WR_Cc|wr|Corner town, northeast rose|1|CFFC|03||2345|rose=1
WR_CFc|wr|Town band, northwest rose|1|CFCF|02||23 67|rose=0
WR_CC|wr|Two town edges, southeast rose|1|CFFC|0 3||2345|rose=2
WR_CRr|wr|Town edge, bending road, southwest rose|1|CFRR|0|23|2347 56|rose=3
TU_CRr|tu|Tunnel below a town edge|1|CRFR|0|1 3|27 3456|tun=13
TU_CRRR|tu|Three tunnels below a town edge|1|CRRR|0|1 2 3|27 34 56|tun=123
TU_RR|tu|Two tunnels under a rock|1|FRRF||1 2|012567 34|tun=12
TU_RRRR|tu|A village road and three tunnels|1|RRRR||0 1 2 3|0127 34 56|tun=123
SC_W|sc|Schoolhouse, west wing|0|RFRR||0 2 3|07 12 34 56|school=1
SC_E|sc|Schoolhouse, east wing|0|RRRF||0 1 2|07 12 34 56|school=2
TR_t01|tr|Corner town, blue fruit|1|CCFF|01||4567|tree=1
TR_t02|tr|Two towns, orange fruit|1|CFFC|3 0||2345|tree=2
TR_t03|tr|Town edge, two roads, red fruit|1|CRRF|0|1 2|2567 34|tree=3
TR_t04|tr|Three roads, black fruit|1|RFRR||0 2 3|1234 56 07|tree=4
TR_t05|tr|Town edge, three roads, green fruit|1|CRRR|0|1 2 3|56 27 34|tree=5
TR_t06|tr|Town edge, two roads, yellow fruit|1|CRFR|0|1 3|27 3456|tree=6
RI_t01|ri|Town edge, bending road, priory rising|1|CRRF|0|12|2567 34|rise=3
RI_t02|ri|Bend in the road, priory rising|1|FFRR||23|012347 56|rise=3
RI_t03|ri|Road up to a town gate, priory rising|1|CFRF|0|2|567 234|rise=3
RI_t04|ri|Town edge, road rising|1|CFFF|0||234567|rise=2
RI_t05|ri|Town edge on the west, road rising|1|FFFC|3||01 2345|rise=2
RI_t06|ri|Two town edges, road rising|1|CFFC|0 3||2345|rise=2
RI_t07|ri|Corner town, road rising|1|CCFF|01||4567|rise=2
RI_t08|ri|Lane to a hamlet and a herb garden, town rising|1|FFRF||2|01234567|gar=1 rise=1
RI_t09|ri|Straight road past a farm, town rising|1|RFRF||02|1234 0567|rise=1
RI_t10|ri|Bend in the road by a pen, town rising|1|FFRR||23|012347 56|rise=1
RI_t11|ri|Three roads meet in a hamlet, town rising|1|FRRR||1 2 3|0127 34 56|rise=1
RI_t12|ri|Two bends past a farm, town rising|1|RRRR||03 12|07 34 1256|rise=1
SI_t01|si|Town edge, bending road|1|CRRF|0|12|2567 34|way=1L2A
SI_t02|si|Corner town, bending road|1|CRRC|03|12|25 34|way=1A2R
SI_t03|si|Bend in the road|1|FFRR||23|012347 56|way=3R2L
SI_t04|si|A road over a town|1|RCRC|13|02|0 1 4 5|way=0L2L
SI_t05|si|Corner town, bending road (banner)|1|CRRC|03p|12|25 34|way=1A2L
SI_t06|si|Road round a priory|1|FRFR||13|0127 3456|mon=1 way=3R1L
SI_t07|si|Straight road past rocks|1|RFRF||02|1234 0567|way=0A2L
SI_t08|si|Two bends round a herb garden|1|RRRR||03 12|1256 07 34|gar=1 way=3L2R
SI_t09|si|Town edge over a road|1|CRFR|0|13|27 3456|way=3R1R
SI_t10|si|Roundabout with three roads|1|RFRR||023|1234 56 07|way=3R2A
SI_t11|si|Town edge, bend to the west|1|CFRR|0|23|2347 56|way=3A2R
SI_t12|si|A road between two towns|1|CRCR|0 2|13|27 36|way=1A3A
LO_t01|lo|Corner town, a bending road, lookout tower (followers)|1|CRRC|03|12|34 25|look=1
LO_t02|lo|Town edge, a road that ends here, lookout tower (followers)|1|CFRF|0|2|234 567|look=1
LO_t03|lo|A bending road, lookout tower (roads)|1|FRRF||12|012567 34|look=4
LO_t04|lo|Town edge, a straight road, lookout tower (roads)|1|CRFR|0|13|3456 27|look=4
LO_t05|lo|Town edge, a road that ends here, lookout tower (roads)|1|FFRC|3|2|01234 5|look=4
LO_t06|lo|Town edge, lookout tower (priories)|1|CFFF|0||234567|look=3
LO_RFR|lo|Straight road, lookout tower (priories)|1|RFRF||02|1234 0567|look=3 own=1
LO_t07|lo|Town edge, a road that ends here, lookout tower (towns)|1|CFRF|0|2|567 234|look=5
LO_t09|lo|Two towns, lookout tower (towns)|1|FCFC|1 3||45 01|look=5
LO_t10|lo|Town edge, a road that ends here, lookout tower (towns)|1|FRFC|3|1|345 012|look=5
LO_t11|lo|Two towns, a road that ends here, lookout tower (banners)|1|CCRF|0 1|2|567 4|look=2
LO_t12|lo|Two towns, a road that ends here, lookout tower (banners)|1|FCRC|1 3|2|01 4 5|look=2
MO_F|mo|The great abbey|1|FFFF|||01234567|mon=1 mona=1 own=1
MO_F2|mo|The abbey on the rock|1|FFFF|||01234567|mon=1 mona=1 own=1
MO_R|mo|The abbey at the lane|1|FFFR||3|01234567|mon=1 mona=1 own=1
MO_t01|mo|A road that ends here, abbey|1|FFRF||2|01234567|mon=1 mona=1
MO_t02|mo|Open field, abbey|1|FFFF|||01234567|mon=1 mona=1
MO_F3|mo|The abbey in the woods|1|FFFF|||01234567|mon=1 mona=1 own=1
M2_F|m2|The abbey on the river|1|FFFF|||01234567|mon=1 mona=1 own=1
M2_R|m2|The pilgrim abbey|1|FFFR||3|01234567|mon=1 mona=1 own=1
M2_R2|m2|The hill abbey|1|FFFR||3|01234567|mon=1 mona=1 own=1
M2_t01|m2|Open field, abbey|1|FFFF|||01234567|mon=1 mona=1
M2_t01_2|m2|Open field, abbey|1|FFFF|||01234567|mon=1 mona=1
M2_F2|m2|The old abbey|1|FFFF|||01234567|mon=1 mona=1 own=1
R2_s|r2|Second river, spring in the hills|1|FFFV|||01234567|riv=3 spring=1
R2_fork|r2|The river forks round a rock|1|FVVV|||7012 34 56|riv=123 fork=1
R2_Ce|r2|Town by the lake where a branch ends|1|CFVF|0||234 567|riv=2 rend=1
R2_v|r2|River lake below the fire hill|1|FFFV|||01234567|riv=3 lake=1 vol=1
R2_CcIIp|r2|River bend by a corner town (banner)|1|CCVV|01p||47 56|riv=32
R2_CIRI|r2|Town gate and a bridge over the river|1|CVRV|0|2|2 7 34 56|riv=31
R2_II|r2|River bend with an islet|1|FFVV|||701234 56|riv=32
R2_t09|r2|Town band|1|VCVC|13||05 14|riv=02
R2_IIh|r2|River bend with a hog herd|1|FFVV|||701234 56|riv=32 herd=1
R2_LIFI|r2|Priory above the river|1|FVFV|||7012 3456|riv=31 mon=1
R2_RrII|r2|River bend and a road bend|1|RRVV||01|7034 12 56|riv=32
R2_RIrI|r2|Road bridge over the river, a tavern|1|RVRV||02|70 12 34 56|riv=31 inn=0
CP_00|cp|The capital, northwest corner|0|FCCR|12|3|701 6|cap=1
CP_10|cp|The capital, north wall|0|FCCC|123||01|cap=1
CP_20|cp|The capital, the castle|0|FCCC|123||01|cap=1
CP_30|cp|The capital, north gate|0|RFCC|23|0|0 123|cap=1
CP_01|cp|The capital, west wall|0|CCCF|012||67|cap=1
CP_11|cp|The capital, the minster|0|CCCC|0123|||cap=1
CP_21|cp|The capital, the smithy|0|CCCC|0123|||cap=1
CP_31|cp|The capital, the market|0|CFCC|023||23|cap=1
CP_02|cp|The capital, southwest corner by a town|0|CCCF|01 2||67|cap=1
CP_12|cp|The capital, south wall|0|CCFC|013||45|cap=1
CP_22|cp|The capital, south gate|0|CCRC|013|2|4 5|cap=1
CP_32|cp|The capital, southeast corner by a town|0|CCFC|03 1||45|cap=1
WB_00|wb|Wheel meadow, northwest|0|FCCF|12||6701|whb=1 own=1
WB_10|wb|Wheel meadow, a road from the north|0|RCCC|123|0|0 1|whb=1 own=1
WB_20|wb|Wheel meadow, north|0|FCCC|123||01|whb=1 own=1
WB_30|wb|Wheel meadow, a town in the northeast|0|FCCC|23 1||01|whb=1 own=1
WB_01|wb|Wheel meadow, a road from the west|0|CCCR|012|3|6 7|whb=1 own=1
WB_11|wb|The wheel|0|CCCC|0123|||whb=1 own=1
WB_21|wb|The wheel, second quarter|0|CCCC|0123|||whb=1 own=1
WB_31|wb|Wheel meadow, east|0|CFCC|023||23|whb=1 own=1
WB_02|wb|Wheel meadow, west|0|CCCF|012||67|whb=1 own=1
WB_12|wb|The wheel, third quarter|0|CCCC|0123|||whb=1 own=1
WB_22|wb|The wheel, fourth quarter|0|CCCC|0123|||whb=1 own=1
WB_32|wb|Wheel meadow, a road from the east|0|CRCC|023|1|2 3|whb=1 own=1
WB_03|wb|Wheel meadow, a town in the southwest|0|CCCF|01 2||67|whb=1 own=1
WB_13|wb|Wheel meadow, south|0|CCFC|013||45|whb=1 own=1
WB_23|wb|Wheel meadow, a road from the south|0|CCRC|013|2|4 5|whb=1 own=1
WB_33|wb|Wheel meadow, southeast|0|CFFC|03||2345|whb=1 own=1
WF_Cc|wf|Corner town, wheel mark 1|2|CCFF|01||4567|whl=1
WF_Rr1|wf|Bend in the road, wheel mark 1|2|FFRR||23|012347 56|whl=1
WF_Rr2|wf|Bend in the road, wheel mark 2|3|FFRR||23|012347 56|whl=2
WF_Rr3|wf|Bend in the road, wheel mark 3|2|FFRR||23|012347 56|whl=3
WF_RFr1|wf|Straight road, wheel mark 1|3|FRFR||13|0127 3456|whl=1
WF_RFr2|wf|Straight road, wheel mark 2|2|FRFR||13|0127 3456|whl=2
WF_RFr3|wf|Straight road, wheel mark 3|3|FRFR||13|0127 3456|whl=3
WF_RRRR|wf|Four roads meet, wheel mark 1|1|RRRR||0 1 2 3|07 12 34 56|whl=1
WF_RrRr|wf|Two bends, wheel mark 1|1|RRRR||03 12|07 1256 34|whl=1
SL_C4|sl|Town all round, a fair inside|1|CCCC|0123|||fair=1
SL_Ccp|sl|Corner town, a fair at its wall (banner)|1|CFFC|03p||2345|fair=1
SL_CC|sl|A fair between two towns|1|CFCF|0 2||23 67|fair=1
SL_C|sl|Town edge, a fair before the gate|1|CFFF|0||234567|fair=1
SL_Ce|sl|Town from the east to a corner, a fair inside|1|FCFF|1||01 4567|fair=1
SL_F|sl|A fair in the fields|1|FFFF|||01234567|fair=1
SL_L|sl|Priory, a fair beside it|1|FFFF|||7012 3456|mon=1 fair=1
SL_RR|sl|Two roads to the fair, west and south|1|FFRR||2 3|012347 56|fair=1
SL_RFR|sl|Two roads to the fair, north and south|1|RFRF||0 2|1234 0567|fair=1
SL_RRr|sl|A road to the fair, a bend beside it|1|FRRR||3 12|701256 34|fair=1
SL_t02|sl|A road with four arms, fair|1|RRRR||0123|07 12 34 56|fair=1
SL_RrR|sl|A bend in the northeast, a road to the fair|1|RRFR||01 3|034567 12|fair=1
DA_C4|da|Town all round, a festival hall|1|CCCC|0123|||hall=1
DA_RRRR|da|Round church, four roads end at it|1|RRRR||0 1 2 3|07 12 34 56|mon=1 lily=1
DA_RR|da|Church with golden domes, two roads end at it|1|FRRF||1 2|34 567012|mon=1 lily=1
BE_t01|be|Town edge under a bending road, betting tent|1|RRCF|2|01|12 3670|bet=1
BE_t02|be|Corner town, a road that ends here, betting tent|1|RCCF|12|0|1 670|bet=1
BE_t03|be|Corner town, a bending road, betting tent|1|CRRC|03|12|34 25|bet=1
BE_t04|be|Corner town, a bending road, betting tent (banner)|1|RRCC|23p|01|12 03|bet=1
BE_t05|be|Town edge, a bending road, betting tent|1|RFCR|2|03|07 1236|bet=1
BE_t06|be|Three roads, betting tent, priory|1|FRRR||1 2 3|0127 34 56|mon=1 bet=1
BE_t07|be|Town edge, a straight road, betting tent|1|FRCR|2|13|0127 36|bet=1
BE_t08|be|A straight road, betting tent|1|FRFR||13|0127 3456|bet=1
BE_t09|be|Two towns, a road that ends here, betting tent|1|RFCC|2 3|0|0 123|bet=1
BE_t10|be|Town edge under a straight road, betting tent|1|CRFR|0|13|27 3456|bet=1
R3_s|r3|A spring with a road that leads away|1|FVFR||3|7012 3456|riv=1 spring=1
R3_t01|r3|River between two towns|1|VCVC|1 3||05 14|riv=02
R3_t03|r3|A town between two road gates|1|RCRC|13|0 2|0 1 4 5|
R3_t04|r3|Pigs in the field|1|FFFF|||01234567|
R3_t05|r3|Corner town with two gate roads|1|CRRC|03|1 2|34 2 5|
R3_t06|r3|Corner town between two fields|1|CFFC|03||23 45|
R3_t07|r3|A priory where four roads end|1|RRRR||0 1 2 3|07 12 34 56|mon=1
R3_t08|r3|Town band with a gate road|1|CFCR|02|3|23 6 7|
R3_t09|r3|Town edge, a gate road and a bend|1|CRRR|0|1 23|2 347 56|
FM_00|fm|The market city, northwest corner|0|FCCF|12||6701|cap=1 own=1
FM_10|fm|The market city, north gate|0|RCCC|123|0|0 1|cap=1 own=1
FM_20|fm|The market city, north wall|0|FCCC|123||01|cap=1 own=1
FM_30|fm|The market city, east gate|0|FRCC|23|1|012 3|cap=1 own=1
FM_01|fm|The market city, west gate|0|CCFR|01|3|456 7|cap=1 own=1
FM_11|fm|The market city, south wall|0|CCFC|013||45|cap=1 own=1
FM_21|fm|The market city, south gate|0|CCRC|013|2|4 5|cap=1 own=1
FM_31|fm|The market city, southeast corner|0|CFFC|03||2345|cap=1 own=1
SP_t07|sp|A straight road, bazaar, tavern|1|RFRF||02|0567 1234|baz=1 inn=0
HI_t02|hi|Town edge, a bending road, hill|1|CFRR|0|23|2347 56|hill=1
CI_t15|ci|Two roads, acrobats|1|RFRF||0 2|1234 0567|acr=1
CI_t17|ci|A bending road, acrobats|1|FFRR||23|012347 56|acr=1
R3_t10|r3|Two towns, a gate road|1|CCRC|03 1|2|4t0 5|
R3_t11|r3|A road between two towns|1|RCRC|1 3|02|05 14|
R3_t12|r3|Corner town with a gate road|1|CFRC|03|2|234 5|
'''
out = []
for l in T.strip().split('\n'):
    i, s, n, c, e, C, R, F, fl = l.split('|')
    o = {'id': i, 'set': s, 'n': n, 'c': int(c), 'e': list(e), 'C': [], 'R': [], 'V': [], 'F': []}
    for t in C.split():
        d = {'e': [int(x) for x in t if x.isdigit()]}
        if 'p' in t: d['p'] = t.count('p')
        o['C'].append(d)
    for t in R.split(): o['R'].append({'e': [int(x) for x in t]})
    for t in F.split():
        if t.startswith('in'): o['F'].append({'h': [], 'ac': [int(x) for x in t[2:]], 'in': 1}); continue
        t, _, more = t.partition('t')   # "56t01": also touches towns 0 and 1 (seen on the picture)
        h = [int(x) for x in t]
        o['F'].append({'h': h, 'ac': [k for k, d in enumerate(o['C']) if any(q in h for sd in d['e'] for q in ((2*sd+7) % 8, (2*sd+2) % 8)) or str(k) in more]})
    if i == 'HI_CRc_v': o['F'][1]['ac'] = [0, 1]
    if i == 'HI_CfCf_v':
        for f in o['F']: f['ac'] = [0, 1]
    if i == 'AB_Cp':
        for f in o['F']: f['ac'] = [0]
    if i in ('KR_CcRR', 'TW_CcRF'):   # the corner town reaches the far corner of the tile, so every field beside a lane touches it
        for f in o['F']: f['ac'] = [0]
    if s == 'wb':   # the wheel itself (town number 0) is no town: the fields round it do not touch it
        for f in o['F']: f['ac'] = [k for k in f['ac'] if k]
    for q in fl.split():
        k, v = q.split('=')
        if k == 'riv': o['V'] = [[int(x) for x in v]]; continue   # river sides
        if k == 'inn': o['R'][int(v)]['inn'] = 1; continue   # a tavern on road number v
        o[k] = int(v) if v.isdigit() else v
    # checks: every side in exactly one piece, every free half edge in exactly one field
    for sd in range(4):
        k = sum(sd in d['e'] for d in o['C' if e[sd] == 'C' else 'R']) if e[sd] in 'CR' else 0
        assert k == (e[sd] in 'CR'), (i, 'side', sd)
        for q in (2*sd, 2*sd+1): assert sum(q in f['h'] for f in o['F']) == (e[sd] != 'C'), (i, 'half', q)
    out.append(o)
want = {'wy': 30, 'kr': 5, 'tw': 18, 'ab': 12, 'sp': 12, 'hi': 18, 'ci': 20, 'sg': 4, 'sk': 6, 'sh': 5, 'fe': 10, 'cs': 6, 'c2': 6, 'pl': 6, 'fl': 8, 'fr': 8, 'go': 8, 'mg': 8, 'rb': 8, 'wr': 6, 'tu': 4, 'sc': 0, 'tr': 6, 'ri': 12, 'si': 12, 'lo': 12, 'mo': 6, 'm2': 6, 'r2': 12, 'cp': 0, 'wb': 0, 'wf': 19, 'sl': 12, 'da': 3, 'be': 10, 'r3': 12, 'fm': 0}; tot = {}
for o in out: tot[o['set']] = tot.get(o['set'], 0) + o['c']
assert tot == want, tot
cnt = lambda k, s='wy': sum(o['c'] for o in out if o['set'] == s and k in o)
assert cnt('baz', 'sp') == 8
assert (cnt('hill', 'hi'), cnt('vin', 'hi'), cnt('mon', 'hi')) == (8, 8, 2)
assert (cnt('cir', 'ci'), cnt('acr', 'ci')) == (12, 8)
assert (cnt('vol'), cnt('wyr'), cnt('gate'), cnt('lady')) == (6, 12, 6, 6)
if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__))
    js = '// generated by plans/tiles.py: the tiles of the added boxes. Always appended after data.js, never reordered (saves hold tile numbers).\n'
    js += 'TT.push(' + ',\n'.join(json.dumps(o, separators=(',', ':'), ensure_ascii=False) for o in out) + ');\n'
    open(os.path.join(here, '..', 'game', 'src', 'exp-data.js'), 'w').write(js)
    print(len(out), tot)
