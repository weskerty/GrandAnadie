// NYC Health self-reported tank inspections. Delta BIN * 3 + count class
// (0 one, 1 two, 2 three or more). Sources and inference: research/roofs.md.
;(()=>{
 const tanks=new Map()
 let id=1000000
 for(const token of `
h 4 5 x 7 5 6 8 6 7 r h 5 5 7 o 7 4 4 4 3 149 ku o 4 3 9 3 3 8 3 5 3 4 3 4 8 3 4 9 3 3 6 3 3 5 6 1e 3 g p 3 9 d 4 3 4 3 3 d 3 9 a1 3 8 c 6 7
8 5 3 8 3 5 4 5 5 9 3 l 9 1o 5 n 3 19 3 6 3 9 o 4 9 7 a 4 6 3 9 4 u 3 m 4 3 4 6 1z 3 e r w 9 9 2z 9 f k 3 6 4 13 o 9 y 3 l 3 59 9 3 3 35 f s
4 4 f 4 3 c 23 3i 10 3l 3 r 1m 43 3 13 14 3 3 6 1j 9 5 a f 3o 8o 4 6 2f c 3o 23 f 1f 36 9x 2r l 37 2f 90 1l u 4o 1o z0 9 6 3l 2l 3 7l r 6r
8d r 49 5u 79 5l ac 59 g9 20 dc u 6x 1uu 1c3 bu 2i u 20 1d 9 bf 46 5c el f0 5i 3 3i 23 o 3 2x 2i c d3 5u 29 3 ho 3 46 1o 80 1r 6 3 r e 6 b0
bc c f 26 d 4 13 f l 29 c 8f 89 o l 56 2x 13 3 3 3 l c 4o 66 2l 3 56 2l 3 6 6 l 16 3 6 3 23 9i 39 6 3 2o 3 1c 2x l 9p 13 ar 3 3 i 4 x 6 1c 6
3 c 3 3 8 3 3 3 p 3 9 9 3 3 l 9 29 19 6 i 49 4 6 c c 19 20 c 3 o 1c 3i 1l 6 6 3 9 3 4 9 16 r 3 6 u 6 3 4c 6 i 3 c c v 3 3 6 10 11 3 3 13 l 3
6 o x 29 10 3c 1r 23 u 6 2u 1d 4 u 10 10 1x 10 l 26 a o c u l 3 6 9 f f c 6r 3 3 3 6 3 29 c 4 9 3f u0 2f 3o ac i 10 c 4 16 3 c c 6 3 1c gi
13 3 i 9 x 39 l cr 3x dr 6 3c i 2r pu fu 3o i9 5x 20 r 2x h7 19 l 9 j u 4l 2f l 3 9 8o 2u 33 56 5f bc 3 i 6 f 6 u 3 9 4 4 4 30 cb 4f c9 7f
4f 3o 29 6 39 7 1o 6 o u 3 l f 3 3 c b 3 13 3 f 9 3 9 6 c 6 9 6 9 13 f 3 6 6 3 x 9 3 3 6 c 2f 6 3 3 2c 20 3f 33 3 i o 1x 2r 3 73 i 9 16 6u
4i 3r 6 2f j 16 o c 6 10 c r 3 6 c r 6 3 3 i 3 f c 6 3 9 3 2f 6 3 c c c 32 19 j c 6 3 3 3 3 9 3 3 3 3 6 3 3 3 c 6 6 6 3 d 9 3 6 3 3 3 3 3 3
7 4 6 6 3 3 3 3 9 3 6 3 3 c c 3 3 3 3 3 3 3 6 c 3 3 3 3 c 3 6 3 6 c 2f 6 23 3 l 66 1i 3u r 6 6 6 10 l i 3 13 9 3 i 13 i u bi 3 9 16 19 c c 6
3 3 6 f 3 3 3 6 3 16 3 c 3 o 6 3 9 9 c 6 3 3 c f 3 3 9 3 3 3 1v a 6 3 3 3 6 3 20 9 3 6 9 9 c 3 3 6 l 6 9 3 9 u 9 5 i 3 u l 3 3 1r 6 3 3 9 6
6 3 7 6 3 3 6 6 9 6 c 3 3 f 3 3 6 5 4 3 f 3 4 4 6 c v 3 6 6 6 3 6 l r 3 4u 1f 3 6 3 9 f c 9 3 f 9 6 3 6 9 1g 3 6 3 3 c 3 r m a 9 6 9 3 f 6 c
c 9 6 3 9 6 6 x 3 i 3 l 3 3 f l l i w c 3 b c f 3 6 9 6 c 3 9 3 3 3 3 f 3 r 6 6 3 6 r i 3 c 9 3 3 6 6 3 3 x 3 9 f 6 9 o r 19 i c o c 10 9 i
i i 3 3 6 3 9 3 i 3 u 7 4 3 3 3 l 9 f 6 3 3 c 6 3 o 3 6 3 6 3 9 6 e b f 3 f 3 a 3 9 l 6 3 i 6 3 3 3 3 3 o 9 3 9 3 6 3 6 3 3 6 3 3 6 c 3 9 3
9 f 3 3 i 9 3 f i 6 i 3 13 6 9 6 c c c i 16 3 f 3 9 9 3 f 6 9 3 3 3 4 6 c 3 3 c f 3 3 6 3 f 9 3 6 3 16 i 10 9 3 i i 4 6 3 9 3 3 4 4 f 3 6 3
9 r 9 f x 3 f 3 r o 3 9 3 6 6 x 9 1u 6 3 y 3 4 j f 9 u zi 1a 9 3 3 ai e 3 6 c 5 4 4 6 d 3 9 c x f 3 l 3 f 3 3 6 3 6 19 6 9 i 6 3 6 u i 6 9 3
i 3 3 4 i 3 3 9 3 6 8 3 x 3 9 3f 3 f 3 3 c 3 9 6 6 6 l 3 o l 4 9 3 3 3 3 f 3f 3 9 9 7 3 6 a 3 3 6 6 3 o i s 3 3 3 3 9 3 3 3 3 f f 9 3 6 9i
ix 3 k 3 3 3 3 3 5 3 3 g0 o 3 r 3 3 l i 19 16 3 6 r 2i c 6 3 3 l 16 9 3 16 3 i 3 2x 3 3 6 3 9 u 3 9 9 3 1f 6 i 3 6 3 x o i 6 o l 6 6 1o 13
1f j 3 u 6 9 6 13 9 r 16 3 x o 13 6 9 f 1f 2r 3 19 33 90 i c 3 9 4 3 3 3 3 3 9 10 6 13 i 9 3 6 3 u l x 3 s0 1f 3 6 f 10 3 3 l 9 6 1c 3 1i l
1c 7o 6 3 3 r o 3 u c 3 3 1f r x 9 6 8u fo 1u 5 9 3 c 6 6 19 r 6 3 r 1o 2f x f i 3 v 3 10 l f i 20 59 3o f 3 3 r 1o u 3l u 9 x 1f 9 33 9 9 6
bl 4y 10 19 6 f r i 3 9 u 9x 7 9 l 16 3l 1c u 3 3 8x j 1r a 6 x 1s i 6 6 3 3 9 2y9 s 9 1i 6 3 3 o 9u 3 3 c 9 14l 6 d f 9 7 3 3 3 8 4 d e 6
2l f f 6 j 3 6 9 i 3 1o 6 9 4 c m u g 3 f n 7 5 5 11b 5 4 8 7 6 3 i0 3 3 6 9 6 6 3 4 9 4r 3 9 6 ld j 6 9 l 3 3 3 6 w 3 3 f 3 3 5 21o c 3 m d
a 7 1s 1q 3 e a 14 r i 1u l o 6 3 14 13 e c 3 3 v 9 3 c 7 c 3 i 6 9 1l c 4 1c 3 d 4 3 a 3 d r 3 3 3 3 19 3 2a 1f 13 16 6 ai l 39 2c 2c 3 eo
9 3 c 3 9 x x 4 1e0 l ll 5 3 r9 a9 2c 19 2i 1r l 6 u 3 2c 36 4x 1x 23 3 c f 9 9 3 3 v 9 o 9 4o 3 6 2i c 6 3 ec 7x 6 r 1iu 6 3 c 1u 3 9 9 3 g
4u 3 6 3 6 6 3 3 7 3 u l g3 f f 3 3f 3 6 9 f 40 3f 10 5 3 c 6 f 6 3 3 6 24 x 1c 27 3u f 4c 3 6 3 3 f b l 6 3 l 6 7x c 3 3 1m9 1c 7f 1u 4 4
8f 6 c 3 f 3 r 29 f 13 13 u 36 e 3 3 24 1c o 2r 1f 3u x 1c 43 26 3 3 6 9 3u 26 3 i 7 6 q 3 i 13 10 i l x c 16 9 3 o 53 6 10 3 6 10 o 7 i o
dc 6 3 i r 6 9 7u c o 3 x 6 1o i c 12 9 9 17 l 2x 3 6 3 3 3 4 16 3 3 f 3 6 17 o o 6 f f 36 1c 3 j 3 x 3 3 3 19 3 c 6 6 3 3 4 3c 43 7 1u 4c c
52 3 6 c l 19 c 3 9 4r 3 6i 26 10 16 u 8 1c a 3 o 3 6 c 9 3 2r 19 13 1r 3 x 3 x 6 3 3 3 3 3 f 3 2r er 1l 6 3f 1o 4i 1o 2x 6 3 3 6 3 9 3 10 3
9 f 3 1c 3 6 u 4o h3 u 1x c o 9 9 f i x 23 20 6 r i c 1l 6 1r a 3 7 1i 3 5u 3 9 c 1i po 3 1i 3 3 f 6 8 i 3 r 3x 3 f 1u 5c 3 6 9 l 9 3 3 3 4
3 3 6c e3 23 c 1o l 3 c f 1l o g 3 1l 39 i 3 3 10 1o 3 f 2o x 1l 9 9 10 3 1l 3 3 l 30 13 f 4 9 6 3 3 d 6 3 3 3 3 3 3 6 6 i 3 c 10 i 3 1i 3
23 6 16 19 1x 3 1j 3 o 3 3 f f u 3 i i 49 s 3 4 5 3 4 4 3 6 4 i f l 3 6 3 l f 6 3 3 3 9 6 9 3 6 4r 13 3 y 9 9 3 4 u 9i 3 3 f 6 6 6 5 3 3 3 c
f 3 3 9 3 d 7 8 6 9 4 e 7 u g kt 3 l l i o 9 3 9 3 6 3 2f 3 f3 16 3 f 3 d c g c 9 ec 3 3 3 6 3 3 4l 9 4 b 6 9 6 p 5 3 i 7 a 5 i 5 3 e 6 3 6
3 9 4 d 4 6 6 8 8 8 e 3 a 3 3 7 c 4 3 5 4 6 3 8 o 6 7 f 3 j 3 6 3 7 4 c s 4 f 6 6 i 3 7 3 3 3 f j0 3 6 3 3 l 3 6 3 8 5 9 3 3 3 c 9 3 h 6 6 3
3 f 4 9 i 5 3 4 3 3 7 4 6 6 o 4 h l9 6 3 c h i 3 o b b 3 3 3 4z 3 3 3 6 3 7 5 b g 4 r 9 6 4 q 3 r f h 4 4 u 6 d 4 c 3 3 3 5 hf 6 6 3 f 3 3 9
3 3 4 5 4 4 3 8 3 4 3 4 c 5 i 7 f 1k c 3 c 3 u 9 6 c 7l di 6q o 6 6 9 i r k 3 9 c 3 9 i f jr 3 4 3 q 3 9 ul 5 3 6 3 7 3 8 3 f c a f 3 c 3 1f
9 f 4 no 83 8 d 9 g 3o ff r f h6 19 o 3s 2r 10 7 6 3 9 f 3 5 3 3 x 3 9 9 3 19 u 10 u 4 3 9 9 7 4 6 7 f c 7 3 3 6u 4 5 5 9 r 3 c 6 3 3 6 9l f
3 9 3 a 9 c c u f bu ao no 7c 1x 1o o 13 1l 3 3 c 1c 9c 1i 1u 3 x 6 80 l r u 6 9 r 9 3 6 3 3 f 9 3 6 r 6 1f 10 16 1a c 3 3 3 f 29 6 3 1u 3 3
6 3 3 3 3 3 u 3 6 6 6 fx 3 3 3 8o 6 3 3 3 4 3 3 3 3 3 4 6 3 53 3 6 6 4 3 3 u 3 i 6c 3 6 f 6d 4 4 1r 9 9 5 6 3 f 9 3 3 6 2x 3 9 3 7 4 6 3o 3
6 9 1u 3 16 3 3 i 1c 13 6p 1s o 11 10 u 6 3 f f 33 o 3 1c i o 3 6 f 3 1l c u 16 x 9 i l 36 a 3 1f 3 l 9 3 3 u 3 1l 3 v 3 9 3 r 3 3 49 1o 3 c
3 c 3 6 3 x x 1f 3 x o x 8l 1v 3 l i p 6 10 i 3 c i r 5c 3 3 10 3 3 3 6 r 3 6 r 9 6 6 3 l o o 1i i 9 1f 4 3 6 c 6 l 9 1i 10 r 6 c 1r 20 13 3
26 3 l 4 u 1l 9 26 1o i6 16 1u 1x 19 19 9 3 14 3 3 3 3 4 3 6 c i 3 i 3 u 6 r 1u hf 3 o 10 x 2x 10 c 3 6 c 3 x 6 3 3 c 3 o 1x c0 10 3 o 3 3
1f o 9 13 3 3 10 6 2u 3 6 3 i i f 9 u 3 c 3 3 r x 1s s 3 16 l 3 3 f 3 3 8r f3 jf 3u 1l 9 6 x 6 3 6 6 3 3 5 3 3 3 u 10 i 4 3 3 3 i o 3 6 23 l
x i 6 3 3 3 13 3 3 1l 10 2c i 9 19 1r 3 19 1f 40 3 39 o 20 99 r f c i 3 9 6 ox l x 2l 6 f o 3 3f 1x 6 3 r l 3 9 10 i a 6 6 x 3 3 9 19 l r 10
u go x 6 26 1i 3i 1f f i 7 l j 6 l c 7i 3 u i ei 3 13 c j3 16 d 9 c i 29 19 u 2r 16 f 1r c u 36 o i6 9 4 6 3 6 3 j 39 8e 1l 3 3 c 6 9 f 3 2c
a9 13 6 l x 3 u 1u u 3 19 30 1i 1l 3 r 3 l 3 r 19 l 6 f c 3 3 6 3 3 3 3 3 3 3 3 3 3 6 3 f 6 3 3 6 3 3 6 3 f 9 3 4c 3 3 3 3 3 6 6 3 3 3 3 23
3 9 3 3 i 3 l 6 9 3 f 6 i 3 x 3 u x 1o 2g 3 26 20 r 33 i9 1u 4 f 13 3 3 3 c 3 3 1o r 3 6 6 3 c i u 9 d 6 f 3 23 3 3 6 3 r u 6 i 6 1r 9 6 i
26 o 3 i o 9 3 f 9 3 6 6 3 3 6 3 6 1u 9 f ii 6 u o 6 9 3 3 6 1f 5o 9 3 1l c a 20 l c 9 r f x 3 8 9 8u 6 u i 1o 3 i 16 6 2f 3 o 1o 3 i 3 10 3
3 6 16 3 9 f 3 l 54 13 1c 3 3 3 3 6 l 3 16 2o u 9 96 2f 20 2c i 9 f f l u u f 4c 36 c r9 f 3 u 1df 56 19 2i l 39 6 1c f 16 u ax 40 4l 30 x c
u 3 6 o o 1f y 59 x 46 r f o 3 3 9 3 6 3u 1i l 13 c 7o 3 6 1x l 3 3 3 6 8f 3 u kr 2u 3 x 1x 1x o 3 l o 3 3 3 9 13 3 1u 20 3 33 1u f 3 3 3 3
3 3 3 6 3 6 3 f 3m 6 6 6 9 u 6 1o 6 6 a 3 9 6 g a 18 9 56 9r 1u jr 53 u0 15r qc 2i n3 wc 3 6 6 9 9 5 33 6 3 3 9 50 sf 1d 40 5c 23 o a3 9 4f
1bo 6 6 c 9 1u 3 16 l fi ai 83 ei 4 i 9 9 ar 5 1o c m pi x 4 6 l 4u o f 3 3 6 19 3 3 p 1f 3c 3 l 6 1i 3 9 3 9 16 c 9 21 c 3 x 10 16 3i cl 36
6 3 3 f f 5c i c 3 3 r 3 3 1i i 3 3 9 3 1l f 3 o 3 3 l 9 3 3 3 6 f 3 9 3 2o o x 3 1o o 3 f 3 3 c 3 r 3 6 l 6 f 3 3 r 1o 10 6 c 3 1r 13 l i 3
3 c 9 9 9 f 3 f l 3 c 3 o m 3 c 6 l 3 3 3 6 3 3 6 c zo zr 3 ao lu 3x 90 1fa 46 3u c 3 9 3 c 6 b3 63 7i 3 3 3 3 3 3 9 3 3 3 3 3 3 3 3 3 2y 1s
30 ei rg 6 ec 17c 57 1f 13u 1g6 1l 1r 23 6f 3 3c 4l cx lf o9 c 26 5o c 3 20 24 7 1s l 5u 6o 6 do 9o h0 3 6 3r 3o ei 3c l 6 u 5r mc qf 3o w6
1ad nu co kr 19 29 2r 83 8i qx l0 f c0 bc 2u 7s 2u bc 1o 1i 4i 1o 1c 2r 26o q0 13 6 t f yx 1o 83 ix e9 56 86 l l p u 23 o 11 3c 3c pf o lb
3m c d0 8i mi 16 c 16 3x cx c c lf bu l 33 3 16 f 3 3 jo 8u f 9c 5f 3 ni 30 il 20 7o n9 gr yi zi jl l eu 3 1o 33 1o j c 1u 13 3u ex 8r l 9 i
c 2o 1u l 6 o 6 6 6 g 6 7 3 1b 3 5 9 3 4 a 6 7 o w i 9 f o i f e c 3 5 9 3 c f c 3 c i 6 3 6 3 f 7 a 6 i l c 7 sx c 57 33 3 4r 6 4 no 91 f
3l 7 4 6d 13 29 c l c o 10 5c v f 1r 10 1l 1e k 2c hf f 3 4 3 f a 3 9 f 3 3 3 9 a 40 13 l 7u p 4 u 19 3 gi a 3 9i v 2v 1i 59 50 f 76 1f 1i 6
9 f f 2s 1v i 2l 2l i a u 1a 9 1x 29 13 2f 27 b 9 9 c q 3n 1o t 1u 9 3v w 2m u x 69 2r 2c 1c x 1m 3 3f 7i kx 3 3 3 8o u 1r 3 x 3 3i 1u 3 3 3
3 s 2f 3 5c 6 x 29 3 26 gc 6u 3 7 4 3 3 3 c 6 2u 1g 2u 2o 3 6 2r 3 6 6 3 6 9 n 1y 1x 6 9 3 c 3 3 l 3 j 16 29 16 6 g 3 i i 1f a o a 9 f i 6 r
j 23 1y 7c 20 1l f a f 6 2r 6 2f 1l r 9 l r 3 6 a 6 a f 9 o 3 3 1r 23 u 1x 6 n 3d r 8s f m 5 70 o 5r 6 1o 4z 1c 7u 1s 6o ji 1x 16 v 4 1o y l
1i 59 39 3 20 13 1a 1l l 7u o 39 6x 1n 10 i 3 o g f i u 9 3 1f 3 3 3 3 3 3 3 3 3 3 f p g l 16 x 41 3f x 16 1l m 10 16 3 7m 3u u 3 f j 23 3
1c f 1c 20 43 f o 2c 3l 3 21 9 e 8 4f 1i c f 2c 40 6f 1i 1x 7 6 c 3 6 f 3u f 3 x f 9 3 6 h 4 3 c x z 5 1u 1h 10 6 3 4x 5 4 p 48 8 4 4 j 1f m
4 4 4 2o 3 3 6 3 3m 3s o f 10 r 6 10 13 3i 23 5o 26 6y a 2c 38 1u 2u s 3o o 2l 4r m j 26 u 30 27 w c 6 ch 3i 26 11 7f 2u 3 16 3c 1r 3c 3f 29
4i 29 p 3x i 1r m 4 c d 1b c 53 j 7 53 o 11 z 11 4 29 f 6 k 14 1p i x c 4 14 4 3 u 3 c 3y j a 4f l 16 3 z m b 9 9 3 49 1c c 19 a 5 f 1l 3 10
2c 4 25 3 a l 3 6 1l 10 i 17 2l fc 53 j b c 5 2f 9 10 x 14l 19 x 1i 1j m 1b f 6 1v 13 3 8 3 9 2i 1i 4 c 1i 3 3 4 9 5 14 b i o k f d 13 6 3 x
3 3 7v 1i 3 c 3 20 5 1c x 3 g o r 6 3 3 3 o 5u 16 9 1c 16 16 1r c 10 c 10 19 o q 4x 13 d 3 6 f 4 r v 2u x 16 l c u l c 1p 6 ar 59 ll 3 g g g
14 t 4i u 2p x 5n a 16 26 9 2u 4 7 i 1g 3 m l 2n 8 5 1n r m p 13 r i 4 16 28 4b i 4t ht 62 18 2l 1p 6 2z 4 1d v 4 p 9 4r 3 d1 26 e 3 3 7 4 j
x 4 h 4 v a g 4 2a 6 1l i 6 f a 4 3 1r 6 7 2g 3l 27 1p s 12 2a 9p n 31 1d g 5 d j 7 1c 9 1w 1s 1q 4r 2v s 2i 3u m 1f 4 d 1e 1m 11 2a 3 o 4 y
f 4o m d 16 3 4 m 1v j 16 8 17 i 6 27 1d r 2v b 7 g 7 1d 61 4c 2d 3 t q h 1r 189 1a 7 p d 39 g 1y 1s 3c 4c
 `.trim().split(/\s+/)){
   const code=parseInt(token,36)
   id+=Math.floor(code/3)
   tanks.set(id,code%3+1)
 }
 // Distant shapes use the same inspection records as the street layer.
 window.CityRoofTankCount=bin=>tanks.get(bin)||0
 // Signed-off NYC DOB filings. Regenerate with node sources/roofs.cjs --refresh.
 const dobTokens=`
bw 10 4xo 1l8 gc 1o lo gk 5l 64 s 3w 2c 70 b8 a4 c 44 1a 50 1l0 3w kk 2a c qs 50 5g ve 24 n8 1ng h 5w nw 1g nw 18 a4 50 3w 3q i 7w 16x
m1 h 1m4 1pw 4s ys 1ht h 5d 8c 17d 42 f0 kc 30 c 30 178 4c k 121 h k tg ak 5o gk 65 9w to c 158 s ho b0 c wk c 4s 9e 2p cs q9 9 fg do 3g
81 58 5w 11g 8x 2h 6x qp bt 3o 1g c dg k jg 30 5o 38 2s 1o q2 38 r8 a9 1o 70 bo ck 1w cs c1 os 9 64 5w 70 hd no oh fw 5o 6s 58 7w qp bo
ec 2x 38 fo ck 9o e4 9 3g hd 2k 7o nd k 8s i 1g lg 64 dg 18 1dw as 98 rg 70 cs 12s 6c 6k 38 1w pw 6s p6 5m b0 64 8s 18c 64 8h fw bo 1d
2s 8k c 3o 14c 3w b8 64 1u2 cc 2c c h tg 18 44 t8 10 64 d0 5w 1w dw 61 2s bg 2c b6 1g zw bw 5l 10 4h 64 30 3g 1ui f5 a4 kk 4p 50 5g 4c
19g 9w 2k c bg 1i4 c 7o sc dg bo 30 9g 2s ap 3d a u4 sh 6l c c 2k c 30 c i4 3o 18 cs k 38 1g 58 c 3w xg 3u 5g 3g c 8s c 2s k po 2s gc 2c
ak o4 cy b8 bo ak ck b0 5w c ss 30 f8 g4 6c 3g 9o 44 9g 5w 2k cc 1o c 43g 50 50 2c gc 5g j8 7o 58 264 1a4 44 o4 c f8 3o d0 44 ys 1ek 38
bw 2gk 1o 3mk 2s ac 170 58 3w 15 e4 gc l0 1o 15 pg 3w 1i4 s9 cpo 3ac 3h0 8c 5po 9g 4s 2h8 ch 1e 164 29 5lo ik ml ax 9 4p 61 tg 64 6c os
1b0 7d 3l 61 6l8 1os 1t8 10 44 mk 4g1 kc 14k jo 184 61 2k rd 2c 58 50 c 1w gq 8s 1xo 1w 24 4p 3w dw vo c 3o 4x 61 7p 17d 4x dt q4 4c b0
3d 1k1 7w c4 k 10 1l 61 8h jg 7w 1j5 8p b8 36y 2c 17d 1is c lw 8s po 50 3g 10 24 n0 7g 4s 8k k wk 4k 1g 1r0 1sc c 1ic 1o k 184 is 4k 2k
2bg 70 1sc 5g h0 2d 7w 1l0 18 4c 6k 2d0 1nm 2dg 5g 2sk 18 1d0 10 1wc j8 4x 52c 24s 1g 3x0 1n0 38 po 7g 4k qk ac 18 mc oc 6c 7w a 10 2c
ic 18k 18 18 k 9w 2ck 55 1oc h8 2s p 3wk 5g jg 1o 3wk 1m 2c 58 k g4 ht dg c4 h8 v0 26k 30 7l ba cc 44 1ng 3w2 2c 44 b8 2a4 1g 27o 70 2s
18 d 158 lg eh 2gs j0 h8 98 gc 1n8 3w sh 7o 10s 6x 5g ec gp bg 1i4 2rw 3kk 15 1w 6p dg 1k4 14a w9 tg 35o 1fw 81 bw s c 89 1rd x 9 ch 29
c 5d 10t tt h sp kc 6p 23o 11p 15t nd c4 2p 1l o9 qp 1hl 9 8h rl dd 5d 6h fl 8h a4 4h 9t nt 2o1 15 49 3l 61 2bu 1d0 3l 5g hd 45 jw 61 c
cp 4hg 1t dg ks k 2fo 4c k s g4 4k 78 9w 2k 11t 15 3l x 4x s h5 4h e9 75 gx 2h ht x oh 4h 17d dl 6h 9 9 9 9 2x 81 81 78 gp c9 dt 7t s 2p
95 7l mh 21 bt ht 78 h 5d 8k 9d 8h 15 9 p 9t p 8h 9 9 29 2x 5d o9 h 2h 8h 9 p 5t 9 1t sc 15 15 4h ch 6h k9 i1 2a gp ic 8x 9 9 9 9 4x p
9 ah ax fd 18 58 41 9w 241 29 1gp 49 9 8k x 4p 2x 3l ft cc ch 21 61 29 9 x dt 41 bd ht ep h 3d i1 29 e4 2p 3l 9 29 3t h 9 p 2h 1d 2p p
i1 g1 41 5l p 4h 55 s9 1g x 2h gx k9 10 kp 81 29 75 41 gh 5t 6p ld 55 ak 5l ip kx i1 l5 p 2h 9 9 l5 61 g1 9 1c9 1fl c1 bl pd i9 115 ap
kp b5 1l om d5 1bl 95 4a 9 7uk jt 1t0 16s ekc 9m4 41o aux 6jd 881 5l ci 84 xo qs g4 gh as ng 2m 18 55 pd 1s1 b8 n0 ss 104 41 h 5g k 9g
yc 18 15w 6k p0 2c c 1w 7w p oc 1o ck h0 k qk 8k 19g 4c h8 4c 70 ic h8 6s 64 ax 9 p8 84 2k cc jw 21 78 1t 1nl x j8 1b5 bo p dg n5 9 9 2p
9 vw 130 5g 4s 15w 4k h8 6c pw 24 1ms f0 1l a4 1ea 424 kc tg 6h 14c 1o h h sc 29 7g 6k 4h 8x h 9 h h5 9 9 9 9 9 x 9 9 9 h 9 h 9 9 9 9 9
9 p 9 h h 9 9 9 9 9 9 2c 16s 75 9 1d0 5w jt gc 7o q1 h 9 h 9 9 9 9 9 9 9 9 9 9 9 9 9 9 9 9 9 ac 5w jm 3o 70 29 g9 dd 4x tl cc tl kc c c
c c c c 4k do hg os 2c c9 jo 4x 9w 1g4 81 9 1t 2x ho p8 50 3o 9o 2h 1d 12c bg 95 4p rq g9 k 2x dl p 4x 1d yh uh ec 9w 18 2yx 35 10 4c p0
s ec k 32 qp 3d 21 5t 30 a4 1w 42 10 2c p 6k ik 4s 7y 4s 36 e9 2h 44 9 qk 2s vt oy ep qp 5w s 1w 7o k bw 9o 7q l8 5g s 3o jw 3fy 24 ac
9 130 pw 4k 55 16 a1 tp c 4s zg 24 5l pt 13g h8 as 5g 8h 7l bl m4 38 14x 3a9 64 8h 15 3l bl 1t 44 89 21 9 35 8p a9 bl
 `
 const features=new Map()
 id=1000000
 for(const token of dobTokens.trim().split(/\s+/)){
   if(!token)continue
   const code=parseInt(token,36)
   id+=code>>3
   features.set(id,code&7)
 }
 const {sin,cos,PI,hypot,min,max,abs,floor}=Math,tau=PI*2
 function hash(a){
   a=Math.imul(a^a>>>16,0x7feb352d)
   a=Math.imul(a^a>>>15,0x846ca68b)
   return (a^a>>>16)>>>0
 }
 // The bare roof sheet is shared by the main massing pass. All texture
 // scales are metric, including smaller roofs and very large podiums.
 function membrane(T,detail){
   const a=new Uint8Array(256*256)
   for(let j=0;j<a.length;j++)a[j]=hash(j)>>>24
   const noise=new T.DataTexture(a,256,256,T.RedFormat)
   noise.wrapS=noise.wrapT=T.RepeatWrapping
   noise.minFilter=T.LinearMipmapLinearFilter;noise.magFilter=T.LinearFilter
   noise.generateMipmaps=true;noise.needsUpdate=true
   const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.83})
   mat.defines={USE_UV:''};mat.name='Manhattan / weathered roof membrane'
   mat.userData.roofDetail=!!detail
   mat.customProgramCacheKey=()=>detail?'nyc-roof-felt-rdf1':'nyc-roof-felt-2'
   mat.onBeforeCompile=s=>{
     s.uniforms.rfField={value:noise}
     s.fragmentShader='uniform sampler2D rfField;\nfloat rf(vec2 q){return texture2D(rfField,q/256.).r-.5;}\n'+s.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       float rfLocal=${detail?'roofDetailAt(vUv,vColor.rgb)':'1.'};
       diffuseColor.rgb*=rfLocal;
       vec2 p=vUv;
       float key=floor(vColor.g*355.+.5);
       // Keep roof rolls parallel to the main grid. The major downtown
       // deviation is intentionally left to the surveyed plate field.
       p=mat2(.998,.063,-.063,.998)*p;
       bool crosswise=mod(key,2.)>.5;
       if(crosswise)p=p.yx;
       float cloud=rf(p*.17),tar=rf(p*.79),grit=rf(p*24.);
       vec2 sheet=p/vec2(1.02+mod(key,3.)*.185,5.9);
       vec2 aa=clamp(fwidth(p),vec2(.002),vec2(5.));
       sheet.y+=.47*floor(sheet.x);
       vec2 d=(.5-abs(fract(sheet)-.5))*vec2(1.05,5.9);
       vec2 lines=1.-smoothstep(.015-aa*.5,.015+aa*.5,d);
       vec2 stroke=lines*min(vec2(1.),.048/aa);
       float run=texture2D(rfField,(floor(sheet)+.5)/256.,-5.).r-.5;
       float damp=smoothstep(.21,.46,cloud+.39*tar);
       float rough=rf(p*vec2(3.7,.78));
       float rfPixel=max(aa.x,aa.y);
       float wear=1.-smoothstep(.02,.49,rfPixel);
       vec2 rfPatch=p/vec2(2.1+mod(key,5.)*.36,3.7+mod(key,4.)*.436);
       rfPatch.y+=.38*floor(rfPatch.x);
       float rfSquare=texture2D(rfField,(floor(rfPatch)+.5)/256.,-5.).r;
       float repair=step(.917,rfSquare)*smoothstep(.004,.045,min(.5-abs(fract(rfPatch.x)-.5),.5-abs(fract(rfPatch.y)-.5)));
       float whiteCoat=step(.312,vColor.g);
       float rfPanels=1.-smoothstep(.42,1.73,rfPixel);
       // Broad matte repair patches survive flight. Keep the higher
       // contrast drip and seam detail for close views of the membrane.
       float coating=.972+.272*tar+.64*grit+.212*cloud+.149*rough-.327*damp;
       coating+=rfPanels*(.22*run-.216*repair+.094*(rfSquare-.5));
       coating-=wear*(.54*max(stroke.x,stroke.y)+.063*repair);
       coating+=.038*whiteCoat*rfPanels*step(.741,rfSquare);
       diffuseColor.rgb*=clamp(coating,.32,1.31)*mix(vec3(1.),vec3(1.,.936,.848),damp);
     `)
     .replace('#include <roughnessmap_fragment>',`
       #include <roughnessmap_fragment>
       roughnessFactor=clamp(.84+.17*rough-.27*damp-.115*whiteCoat+.15*(rfLocal-1.),.46,.98);
     `)
     detail?.install(s)
   }
   mat.addEventListener('dispose',()=>noise.dispose());return mat
 }
 // Single 4-by-6 sheet. The cutouts share the opaque pass and cast shadows.
 function equipment(k,layers){
   const T=k.T,r=k.rng(4673)
   const map=k.tex(1024,1536,c=>{
     function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
     function line(a,b,x,y,w,col){
       c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.stroke()
     }
     function disc(x,y,s,col,w=0){
       c.beginPath();c.arc(x,y,s,0,tau)
       if(w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}
       else{c.fillStyle=col;c.fill()}
     }
     function slot(i,fn,slices=1){
       // This private context belongs to the sheet until publication.
       // Save once and retain the same clip across a multi-part painting.
       for(let part=0;part<slices;part++)layers.push(function equipmentPanel(){
         if(!part){
           c.save();c.translate(256*(i%4),256*(i>>2))
           c.beginPath();c.rect(0,0,256,256);c.clip()
         }
         fn(part)
         if(part===slices-1)c.restore()
       })
     }
     function metal(){
       rect(0,0,256,256,'#ced1cf');rect(4,4,248,248,'#706f6a')
       rect(6,6,243,243,'#ecebe5')
       for(let i of [13,243])for(let j of [13,243])disc(i,j,2,'#453f37')
     }
     // Neutral coating, axial fan, end-louvers and intake doors.
     slot(0,()=>rect(0,0,256,256,'#eeeeeb'))
     slot(1,()=>{
       metal()
       disc(128,128,105,'#989b9d');disc(128,128,101,'#282927')
       c.save();c.translate(128,128)
       for(let i=0;i<8;i++){
         c.rotate(PI*.25);c.fillStyle='#686966'
         c.beginPath();c.moveTo(0,0);c.lineTo(-18,-83);c.quadraticCurveTo(0,-106,23,-89);c.lineTo(15,-14);c.fill()
       }
       c.restore();disc(128,128,24,'#41423d')
       for(let i=15;i<104;i+=7)disc(128,128,i,'#999993',1.7)
       for(let i=0;i<8;i++)line(128,128,128+97*sin(i*PI/4),128+97*cos(i*PI/4),2,'#bbbcb8')
       disc(128,128,11,'#777771')
     })
     slot(2,()=>{
       metal();rect(16,23,224,186,'#484647')
       for(let y=29;y<206;y+=12)rect(16,y,224,4,'#93908b')
       for(let x of [87,171])rect(x,23,4,186,'#b6b6b3')
       rect(18,219,63,9,'#88786b')
     })
     slot(3,()=>{
       metal()
       for(let x of [38,144])rect(x,4,3,244,'#837f78')
       rect(132,131,7,30,'#484641');rect(62,137,38,18,'#ac6541')
       rect(55,24,69,91,'#666962')
       for(let y=28;y<115;y+=8)rect(55,y,69,3,'#989994')
     })
     // Cedar staves, galvanised cap, braced subframe and access ladder.
     slot(4,()=>{
       rect(0,0,256,256,'#79634e')
       for(let i=0;i<16;i++){
         let v=110+floor(58*r())
         rect(i*16+1,0,15,256,'rgb('+[v,v-17,v-37].join(',')+')')
         for(let j=0;j<9;j++)rect(i*16+r()*15,r()*232,1,17+50*r(),'#2a26181d')
       }
       for(let y of [6,29,62,91,114,137,157,177,194,211,226,239,250]){
         rect(0,y-1,256,4,'#231c19a3');rect(0,y-1,256,1,'#989485')
         rect(y%3*103+19,y-2,13,5,'#3a3b35')
       }
       const g=c.createLinearGradient(0,0,0,256)
       g.addColorStop(0,'#2419105c');g.addColorStop(.25,'#211c1a00');g.addColorStop(1,'#1a180f65')
       rect(0,0,256,256,g)
     })
     slot(5,()=>{
       rect(0,0,256,256,'#b6bac1')
       for(let i=0;i<8;i++){
         rect(i*32,0,3,256,'#757773');rect(i*32+3,0,2,256,'#dddccf')
       }
     })
     slot(6,()=>{
       for(let x of [0,238])rect(x,0,18,256,'#524f49')
       for(let y of [0,16,231])rect(0,y,256,15,'#494642')
       for(let i=0;i<2;i++){
         line(14,225*i+12,242,239-i*225,9,'#353a3b')
         line(14,225*i+9,242,236-i*225,1.6,'#ad9f8b')
       }
     })
     slot(7,()=>{
       rect(4,0,13,256,'#474849');rect(239,0,13,256,'#474849')
       for(let i=0;i<17;i++)rect(12,15*i,232,3,'#363733')
     })
     // North lights, masonry access house, coping and roof door.
     slot(8,()=>{
       const g=c.createLinearGradient(0,0,98,256)
       g.addColorStop(0,'#94a7b4');g.addColorStop(1,'#313f47');rect(0,0,256,256,g)
       for(let x=0;x<260;x+=42){rect(x,0,6,256,'#272b29');rect(x,0,2,256,'#b2b4ad')}
       for(let y of [0,125,247])rect(0,y,256,9,'#464743')
     })
     slot(9,()=>{
       rect(0,0,256,256,'#a4a095')
       for(let y=0;y<256;y+=8)for(let x=y%16?-13:0;x<256;x+=25){
         const v=171+floor(r()*53);rect(x,y,24,7,'rgb('+[v,v-14,v-19].join(',')+')')
       }
     })
     slot(10,()=>{
       rect(0,0,256,256,'#c5c2bb');rect(0,0,256,30,'#efefeb')
       rect(0,30,256,10,'#777873')
       for(let x of [45,95,163,224])rect(x,0,2,256,'#938e88')
     })
     slot(11,()=>{
       rect(0,0,256,256,'#343a38');rect(15,9,226,247,'#858483')
       rect(29,108,12,39,'#373c39');rect(103,47,55,30,'#963e25')
       for(let y=187;y<234;y+=6)rect(55,y,144,3,'#3b3937')
     })
     slot(12,()=>{
       rect(0,0,256,256,'#5a4c39')
       for(let i=0;i<32;i++){
         const v=136+floor(r()*57);rect(i*8,0,7,256,'rgb('+[v,v-19,v-52].join(',')+')')
         for(let y of [14,118,232])rect(i*8,y,7,1,'#735036')
       }
     })
     slot(13,()=>{
       for(let y of [7,42,212])rect(0,y,256,8,'#3a3b3d')
       for(let x=0;x<256;x+=12)rect(x,7,4,246,'#272927')
     })
     slot(14,()=>{
       rect(0,0,256,256,'#303d28')
       for(let i=0;i<500;i++)disc(256*r(),256*r(),3+r()*15,['#536836','#566f2d','#8e994c','#445337'][i%4])
     })
     slot(15,()=>{
       const g=c.createRadialGradient(128,128,32,128,128,122)
       g.addColorStop(0,'#1a1b1c');g.addColorStop(.74,'#323536');g.addColorStop(.78,'#949392');g.addColorStop(1,'#70706f')
       rect(0,0,256,256,g)
     })
     // PV modules, folded ducts, bitumen, galvanized cooling-tower shroud.
     slot(16,()=>{
       rect(0,0,256,256,'#b2b4ae')
       for(let x=3;x<256;x+=64)for(let y=3;y<256;y+=128){
         rect(x,y,58,122,'#192638')
         for(let i=0;i<6;i++)for(let j=0;j<12;j++){
           const v=43+floor(12*r())
           rect(x+1+i*9.5,y+1+j*10,8.9,9.3,'rgb('+[v-8,v+8,v+26].join(',')+')')
         }
         for(let i=0;i<6;i++)rect(x+5+i*9.5,y+1,.75,120,'#7a8b9e')
       }
     })
     slot(17,()=>{
       rect(0,0,256,256,'#b3b4ae')
       for(let i=0;i<4;i++){
         let a=64*i
         line(a,0,a+64,256,2,'#85837f');line(a+64,0,a,256,2,'#cfcdc4')
         rect(a,0,5,256,'#555657');rect(a+2,0,4,256,'#d2d2cb')
       }
       for(let j of [4,245])rect(0,j,256,7,'#7d827e')
     })
     slot(18,()=>{
       rect(0,0,256,256,'#aaa9a4')
       for(let x=0;x<256;x+=32){
         rect(x,0,2,256,'#68625d');rect(x+2,0,1.5,256,'#ece9dd')
         rect(x,256*r(),32,1,'#696458')
       }
       for(let i=0;i<730;i++)rect(r()*256,r()*256,r()*20,r()*16,'#3b322c0d')
       for(let t=0;t<4;t++){
         const v=c.createLinearGradient(0,0,0,24)
         v.addColorStop(0,'#211f1cc2');v.addColorStop(1,'#312c2700')
         rect(0,0,256,24,v)
         c.translate(256,0);c.rotate(PI/2)
       }
     })
     slot(19,()=>{
       rect(0,0,256,256,'#454845')
       for(let x=0;x<256;x+=7)rect(x,0,2,256,'#94928a')
       for(let y of [0,61,123,184,246]){
         rect(0,y,256,11,'#1d211e');rect(0,y,256,6,'#ada999')
       }
       for(let x of [0,75,178,243])rect(x,0,13,256,'#c4c1b8')
       rect(12,101,23,45,'#d9d7c6');rect(12,101,23,12,'#a24531')
     })
     // Sedum, rubber service path, planter silhouettes and louvers.
     slot(20,()=>{
       rect(0,0,256,256,'#64583e')
       for(let i=0;i<480;i++){
         const x=r()*256,y=r()*256,t=floor(r()*6)
         for(let n=0;n<16;n++)disc(x+18*r(),y+16*r(),1+5*r(),['#788049','#65703d','#4b582f','#857541','#9c994d','#88583e'][(n%5===0?floor(r()*6):t)])
       }
       for(let i=0;i<3e3;i++)rect(r()*256,r()*256,2,2,i%2?'#12130066':'#f8e7a74f')
     })
     slot(21,()=>{
       rect(0,0,256,256,'#494441')
       for(let i=0;i<7;i++){
         const v=201+floor(r()*25)
         rect(36.57*i+1,4,34.8,248,'rgb('+[v,v-2,v-4].join(',')+')')
         for(let j=17;j<251;j+=14)rect(36.57*i+1,j,34.8,2,'#68676377')
       }
     })
     slot(22,part=>{
       for(let i=21*part;i<21*(part+1);i++){
         const x=256*r(),y=88+130*r()
         const col=['#394121','#526132','#435524','#75823a'][i%4]
         line(x,256,x+13,y,3,'#382d1f')
         for(let j=0;j<31;j++)disc(x+r()*25,y+r()*67-29,2+r()*9,col)
       }
     },6)
     slot(23,()=>{
       rect(0,0,256,256,'#999588');rect(3,4,250,249,'#47443e')
       for(let y=4;y<250;y+=12){
         rect(4,y,248,6,'#77756f');rect(4,y+4,248,3,'#bcbcb3')
       }
       for(let x of [3,86,166,246])rect(x,0,7,256,'#9b978f')
     })
     // Fine age variations above the paint, preserving the cutouts.
     for(let a=0;a<12600;a+=1400)layers.push(function zincAge(){
       if(!a)c.globalCompositeOperation='source-atop'
       for(let i=a;i<a+1400;i++)rect(r()*1024,r()*1536,r()*5,1+r()*12,r()>.42?'#13100b1f':'#fcf3de20')
     })
     for(let i of [2,3,4,5,9,10,11,17,19,23])slot(i,()=>{
       for(let j=0;j<57;j++){
         let x=254*r(),y=r()>.4?0:r()*242
         for(let t=0;t<5;t++)rect(x+r()*4,y,.5+4*r(),5+r()*106,'#36231115')
       }
     })
   })
   map.anisotropy=2
   const mat=new T.MeshStandardMaterial({map,vertexColors:true,side:T.DoubleSide,alphaTest:.38,roughness:.71,metalness:.07})
   mat.onBeforeCompile=s=>{
     s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>',`
       #include <roughnessmap_fragment>
       vec2 bin=floor(vec2(vMapUv.x,1.-vMapUv.y)*vec2(4.,6.));
       float tileNo=bin.x+4.*bin.y;
       bool glassPart=tileNo==8.||tileNo==16.;
       roughnessFactor=glassPart?.24:(tileNo==5.||tileNo==17.)?.45:.77;
     `).replace('#include <emissivemap_fragment>',`
       #include <emissivemap_fragment>
       if(glassPart){
         vec3 view=normalize(vViewPosition);
         vec3 r=inverseTransformDirection(reflect(-view,normal),viewMatrix);
         float t=smoothstep(-.02,.72,r.y);
         float fres=.05+.60*pow(1.-max(dot(view,normal),0.),4.);
         totalEmissiveRadiance+=fres*mix(vec3(.14,.12,.11),vec3(.42,.61,.8),t);
       }
     `)
   }
   mat.name='Manhattan / rooftop equipment'
   mat.addEventListener('dispose',()=>map.dispose())
   return mat
 }

 // Project a plate onto its longest edge, avoiding the Manhattan-wide
 // axis assumption on Broadway and in the Financial District.
 function plate(lot,detail){
   const outline=lot.roof
   if(!outline||outline.length<3||!Number.isFinite(lot.base+lot.h)||lot.h<3.2)return
   const [X,Z]=outline[0]
   let length=0,ux=1,uz=0,area=0
   for(let i=0,j=outline.length-1;i<outline.length;j=i++){
     const [x,z]=outline[i],[u,v]=outline[j],dx=u-x,dz=v-z
     const d=dx*dx+dz*dz
     area+=(x-X)*(v-Z)-(z-Z)*(u-X)
     if(d>length){ux=dx;uz=dz;length=d}
   }
   if(abs(area)<36||length<3)return
   ux/=Math.sqrt(length);uz/=Math.sqrt(length)
   const local=([x,z])=>[(x-X)*ux+(z-Z)*uz,(z-Z)*ux-(x-X)*uz]
   const holes=lot.roofHoles||lot.holes||[]
   const edge=outline.map(local),rings=[edge,...holes.map(r=>r.map(local))]
   let left=Infinity,right=-Infinity,back=Infinity,front=-Infinity
   for(const [x,z] of edge){left=min(left,x);right=max(right,x);back=min(back,z);front=max(front,z)}
   const W=right-left,D=front-back
   if(min(W,D)<2.36||!Number.isFinite(W+D))return
   const level=lot.base+lot.h,id=+lot.id,seed=hash(id),type=lot.type
   const boxes=[],blocking=[]
   const signal=detail?.site(X,Z,ux,uz)
   // A narrow row of adjoining walk-ups should not line up all its roof
   // access, vents and fans on exactly the same two axes. Keep the first
   // choice near one party wall, and vary the depth along each lot.
   const narrow=!signal&&lot.h<39&&W>D*1.31&&D<12.8&&abs(area)<690&&type<=3
   // Every footprint is a box in roof coordinates with clear margins.
   // On a concave polygon the four corners alone are insufficient. Test
   // centre parity AND all boundary segments against its separating axes.
   function test(line,x,z,w,d,inside,ax=1,az=0){
     let odd=false
     for(let i=0,j=line.length-1;i<line.length;j=i++){
       const A=line[j],B=line[i]
       if((A[1]>z)!==(B[1]>z)&&x<(B[0]-A[0])*(z-A[1])/(B[1]-A[1])+A[0])odd=!odd
       let u=(A[0]-x)*ax+(A[1]-z)*az,U=(B[0]-x)*ax+(B[1]-z)*az
       if(min(u,U)>w||max(u,U)<-w)continue
       let v=(A[1]-z)*ax-(A[0]-x)*az,V=(B[1]-z)*ax-(B[0]-x)*az
       if(min(v,V)>d||max(v,V)<-d)continue
       if(abs(u*V-v*U)<=w*abs(V-v)+d*abs(U-u)+1e-7)return false
     }
     return odd===inside
   }
   function fits(x,z,w,d,ax=1,az=0){
     for(let i=0;i<rings.length;i++)if(!test(rings[i],x,z,w,d,i===0,ax,az))return false
     for(const p of blocking)if(!test(p,x,z,w,d,false,ax,az))return false
     return true
   }
   function site(w,d,i,margin=.38){
     const a=w*.5+margin,b=d*.5+margin
     if(W<2*a||D<2*b)return
     const s=hash(seed+i*167),tries=i===0?35:15
     const prefer=signal&&i>=1&&i<=7&&w>=2
     let best,score=0,options=0
     check:for(let j=0;j<tries;j++){
       const side=narrow&&!j&&i>0&&i<=7
       const fx=side?.063+.874*(s/4294967296):j===0?(i===0?.23:i===1?.59:.19)+.23*(s/4294967296):(s/4294967296+j*.754877666)%1
       const fz=side?((s&1)?.765:.023)+.208*(s&65535)/65536:j===0?.18+.64*(s&65535)/65536:((s&65535)/65536+j*.56984029)%1
       const x=left+a+fx*(W-2*a),z=back+b+fz*(D-2*b)
       for(const v of boxes)if(abs(x-v.x)<v.a+a&&abs(z-v.z)<v.b+b)continue check
       if(!fits(x,z,a,b))continue
       const slot={x,z,w,d,a,b}
       if(!prefer){boxes.push(slot);return slot}
       const rank=signal(x,z)
       if(!best||rank>score+24){best=slot;score=rank}
       if(++options===3||score>166)break
     }
     if(best)boxes.push(best)
     return best
   }
   const point=(x,y,z)=>[X+x*ux-z*uz,level+y,Z+x*uz+z*ux]
   const areaM=abs(area)*.5,commercial=[0,4,6,7,9].includes(type)
   const working=areaM>440&&min(W,D)>7.4&&(commercial||type===5&&areaM>1040)
   return {lot,level,edge,point,local,fits,site,signal,working,narrow,W,D,ux,uz,blocking,boxes,seed,id,type,area:areaM,sign:Math.sign(area)}
 }

 // Localized dirt, runoff and occlusion. The transparent pass only tints
 // the roof under each unit. Its falloff is metric, unaffected by scale.
 function contact(T){
   const m=new T.ShaderMaterial({
     transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
     vertexShader:`
       #include <common>
       #include <logdepthbuf_pars_vertex>
       attribute vec3 extents;
       varying vec2 uvRoof;
       varying vec3 boxRoof;
       void main(){
         uvRoof=uv;
         boxRoof=extents;
         gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
         #include <logdepthbuf_vertex>
       }`,
     fragmentShader:`
       #include <common>
       #include <logdepthbuf_pars_fragment>
       varying vec2 uvRoof;
       varying vec3 boxRoof;
       void main(){
         #include <logdepthbuf_fragment>
         vec2 d=abs(uvRoof)-boxRoof.xy;
         float amount=clamp(1.-length(max(d,vec2(0.))),0.,1.);
         if(boxRoof.z<0.){
           // Signed gain selects the inner face of parapet flashing.
           // The horizontal coordinate is in 42 cm units along the edge.
           float t=uvRoof.y*.5+.5,x=uvRoof.x;
           float drip=.73+.151*sin(x*1.71)+.087*cos(x*4.1)+.071*sin(x*10.8);
           float water=1.-smoothstep(.0,drip,t);
           amount=water*water*(1.-clamp(d.x,0.,1.));
           float felt=(1.-smoothstep(.14,.174,t))*(.7+.3*drip);
           amount=.81*amount+.18*felt;
         }else amount*=amount;
         gl_FragColor=vec4(.043,.034,.025,amount*abs(boxRoof.z));
       }`
   })
   m.name='Manhattan / roof runoff'
   return m
 }
 function scratch(limit){
   const n=limit*3+512
   return {
     P:new Float32Array(n*3),N:new Int8Array(n*3),U:new Uint16Array(n*2),C:new Uint8Array(n*3),I:new Uint16Array(n),
     D:new Float32Array(n),Q:new Float32Array(n),V:new Float32Array(n),J:new Uint16Array(n),palette:new Map()
   }
 }
 function batch(T,{P,N,U,C,I,D,Q,V,J,palette}){
   let vertex=0,index=0,contact=0,decal=0
   function shadow(a,b,c,d,w,h,gain=.48){
     const i=contact
     for(let p of [a,b,c,d]){
       const j=contact++*3
       D[j]=p[0];D[j+1]=p[1];D[j+2]=p[2];V[j]=w-1;V[j+1]=h-1;V[j+2]=gain
     }
     let n=i*2
     Q[n++]=-w;Q[n++]=-h;Q[n++]=w;Q[n++]=-h;Q[n++]=w;Q[n++]=h;Q[n++]=-w;Q[n]=h
     J[decal++]=i;J[decal++]=i+1;J[decal++]=i+2;J[decal++]=i;J[decal++]=i+2;J[decal++]=i+3
   }
   function face(a,b,c,d,tone,tile=0,u=0,w=1,shade=1){
     if(!palette.has(tone))palette.set(tone,new T.Color(tone))
     const col=palette.get(tone),j=vertex
     const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2]
     const x=c[0]-a[0],y=c[1]-a[1],z=c[2]-a[2]
     const nx=dy*z-dz*y,ny=dz*x-dx*z,nz=dx*y-dy*x
     const len=1/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1)
     const X=(tile%4)*.25+.003,Y=(5.012-(tile>>2))/6
     function put(p,s,t,f){
       const n=vertex*3,k=vertex++*2
       P[n]=p[0];P[n+1]=p[1];P[n+2]=p[2]
       N[n]=nx*len*127;N[n+1]=ny*len*127;N[n+2]=nz*len*127
       U[k]=(X+s*.244)*65535;U[k+1]=(Y+t*.976/6)*65535
       C[n]=col.r*f*255;C[n+1]=col.g*f*255;C[n+2]=col.b*f*255
     }
     put(a,u,0,shade);put(b,w,0,shade);put(c,d?w:(w+u)*.5,1,1)
     I[index++]=j;I[index++]=j+1;I[index++]=j+2
     if(d){put(d,u,1,1);I[index++]=j;I[index++]=j+2;I[index++]=j+3}
   }
   function mesh(m,occlusion){
     const g=new T.BufferGeometry()
     if(contact*3>D.length||index>I.length)throw Error('Roof buffer overflow')
     g.setAttribute('position',new T.BufferAttribute(P.slice(0,vertex*3),3))
     g.setAttribute('normal',new T.BufferAttribute(N.slice(0,vertex*3),3,true))
     g.setAttribute('uv',new T.BufferAttribute(U.slice(0,vertex*2),2,true))
     g.setAttribute('color',new T.BufferAttribute(C.slice(0,vertex*3),3,true))
     g.setIndex(new T.BufferAttribute(I.slice(0,index),1));g.computeBoundingSphere()
     const o=new T.Mesh(g,m)
     o.matrixAutoUpdate=false;o.castShadow=o.receiveShadow=true;o.name='Rooftop plant'
     if(decal){
       const a=new T.BufferGeometry()
       a.setAttribute('position',new T.BufferAttribute(D.slice(0,contact*3),3))
       a.setAttribute('uv',new T.BufferAttribute(Q.slice(0,contact*2),2))
       a.setAttribute('extents',new T.BufferAttribute(V.slice(0,contact*3),3))
       a.setIndex(new T.BufferAttribute(J.slice(0,decal),1));a.computeBoundingSphere()
       const s=new T.Mesh(a,occlusion)
       s.name='Rooftop contacts';s.matrixAutoUpdate=false;s.renderOrder=-1;o.add(s)
     }
     return o
   }
   return {face,shadow,mesh,count:()=>(index+decal)/3}
 }

 function place(b,far,stats){
   const face=b.face,steel=0x969590,dark=0x484743,white=0xfaf8ed
   function faceSet(p){
     const point=p.point
     function box(x,y,z,w,h,d,tone,side=0,top=0,noLid=false){
       const L=x-w*.5,R=x+w*.5,A=z-d*.5,B=z+d*.5,H=y+h
       const a=point(L,y,A),b=point(R,y,A),c=point(R,y,B),d0=point(L,y,B)
       const e=point(L,H,A),f=point(R,H,A),g=point(R,H,B),i=point(L,H,B)
       face(b,a,e,f,tone,side,0,1,.61)
       face(a,d0,i,e,tone,side,0,1,.56)
       face(c,b,f,g,tone,side,0,1,.56)
       face(d0,c,g,i,tone,side,0,1,.61)
       if(!noLid)face(i,g,f,e,tone,top)
     }
     function deck(x,z,w,d,y,tone,map=0){
       const l=x-w*.5,r=x+w*.5,a=z-d*.5,b=z+d*.5
       face(point(l,y,b),point(r,y,b),point(r,y,a),point(l,y,a),tone,map)
     }
     function soil(x,z,w,d,fade=.369,gain=.51){
       if(far)return
       const a=w*.5+fade,r=d*.5+fade,t=.007
       b.shadow(point(x-a,t,z-r),point(x+a,t,z-r),point(x+a,t,z+r),point(x-a,t,z+r),a/fade,r/fade,gain)
     }
     return {box,deck,point,soil}
   }
   function tank(p,idx){
     const {point,box,deck,soil}=faceSet(p),d=3.04+(p.seed%11)*.072
     const site=p.site(d+.52,d+.52,idx===0?0:8)
     if(!site)return false
     const {x,z}=site,r=d*.5,H=1.69+(p.seed%8)*.235,Y=H+d*1.08
     const n=far?8:16
     stats.tanks++
     // Structural frame, access ladder and vertical supply line.
     const square=(a,y)=>point(x+cos(a)*r*1.025,y,z+sin(a)*r*1.025)
     for(let j=0;j<4;j++){
       const a=(j+.5)*PI*.5
       face(square(a,0),square(a+PI*.5,0),square(a+PI*.5,H+.09),square(a,H+.09),white,6)
     }
     if(!far){
       soil(x,z,d*.935,d*.935,.594,.56)
       deck(x,z,d*.866,d*.865,.016,0x74736f,18)
       box(x,0,z,.174,H,.174,steel)
       box(x,H-.206,z,d*.842,.226,d*.842,dark)
       const L=z+r+.154
       face(point(x-.265,0,L),point(x+.265,0,L),point(x+.265,Y,L),point(x-.265,Y,L),white,7)
       // Inlet riser on the back of the tank, cage tie and roof vent.
       box(x+.28,0,z-r-.056,.121,Y*.953,.116,0x726654)
       box(x,Y+r*.464,z,.236,.36,.236,steel,5)
       box(x,H-.109,L-.157,.617,.078,.422,dark)
     }
     const drum=(a,y,R)=>point(x+cos(a)*R,y,z+sin(a)*R)
     const apex=point(x,Y+r*.535,z)
     const roofTone=[0x98938f,0xd4d3ce,0x898582,0xcac2b1,0x7d7d7c,0xe1e2e1][(p.seed>>7&31)%6]
     const wood=[0xcebca5,0xffeeca,0xe5e2d9,0xddd6c8,0x938d83][p.seed%5]
     for(let j=0;j<n;j++){
       const a=j*tau/n,t=(j+1)*tau/n,q=n/4,v=j%q/q
       // Axial faces rise from the floor to a closed, overhanging cone.
       face(drum(t,H,r),drum(a,H,r),drum(a,Y,r),drum(t,Y,r),wood,4,v,v+1/q,.83)
       face(drum(t,Y,r+.123),drum(a,Y,r+.123),apex,null,roofTone,5,0,.25)
       if(!far)face(drum(t,Y-.099,r+.031),drum(a,Y-.099,r+.031),drum(a,Y,r+.123),drum(t,Y,r+.123),dark)
     }
     return true
   }
   function house(p){
     const {point,box,soil}=faceSet(p),modern=p.type===7||p.type===6||p.lot.year>1970
     const office=p.type===4
     const w=min(p.W*.383,p.narrow?2.72+.311*((p.seed>>>8)&7):modern?11.9:office?7.31:5.41)
     const d=min(p.D*.49,p.narrow?1.85+.194*((p.seed>>>11)&7):modern?6.97:office?5.15:3.94)
     if(w<2.53||d<1.75)return
     const s=p.site(w+.23,d+.23,1)
     if(!s)return
     const {x,z}=s,h=modern?2.41+(p.seed%5)*.434:office?3.16:2.37
     const color=modern?[0xabb1ac,0x747e82,0xc2bfb8][p.seed%3]:[0xaf7155,0x9b6b5a,0xbfb5a1,0xa19585][p.seed%4]
     box(x,0,z,w,h,d,color,modern?23:9,18,!far)
     if(!far){
       soil(x,z,w,d,.475,.67)
       box(x,h-.076,z,w+.148,.198,d+.148,steel,10,18)
       const X=x+w*.24,Z=z+d*.5+.024
       face(point(X-.507,.024,Z),point(X+.507,.024,Z),point(X+.507,2.198,Z),point(X-.507,2.198,Z),white,11)
       const lx=x-w*.233
       face(point(lx-.335,h-.877,Z),point(lx+.335,h-.877,Z),point(lx+.335,h-.331,Z),point(lx-.335,h-.331,Z),steel,23)
       face(point(x-w*.5-.158,0,z-.253),point(x-w*.5-.158,0,z+.253),point(x-w*.5-.158,h+.565,z+.253),point(x-w*.5-.158,h+.565,z-.253),white,7)
       // Galvanized rain leader on the return. The lip projects past the cap.
       box(x+w*.5+.047,0,z-d*.321,.096,h+.14,.097,0x797873)
       if(p.seed%3===0)box(x-w*.24,h+.122,z,.811,.72,.83,0x999792,2,15)
       else if(p.seed%3===1)box(x,h+.122,z,w*.384,.353,d*.396,0xaaa69e,23,8)
     }
     p.core=s
     stats.houses++
   }
   function hvac(p,idx){
     const {box,deck,soil}=faceSet(p)
     const bank=idx===2&&p.area>631&&(p.type===4||p.utility)
     const scale=bank?2.02:p.narrow?.681+.056*((p.seed>>>(13+idx))&7):p.area>580?1.473:p.area>205?1.146:.884
     const n=p.area>470?2+((p.seed>>(3+idx))&1):1+((p.seed+idx)%2)
     const w=scale*(n+.34),d=scale*(bank?2.223:1.155)
     const s=p.site(w+.195,d+.183,idx+2,.316)
     if(!s)return
     const {x,z}=s,h=scale*(.923+((p.seed+idx)%3)*.191),tone=[0xdcd9ca,0xbab9b4,0xc7ced4,0xaca89e][(idx+p.seed)%4]
     box(x,0,z,w,h,d,tone,bank?19:(idx+p.seed)%3===0?23:2,17)
     for(let j=0;j<n;j++)for(let l=0;l<=(bank?1:0);l++){
       deck(x+scale*(j+.5-n/2),z+(bank?scale*(l-.5):0),scale,scale,h+.018,tone,1)
     }
     if(!far){
       soil(x,z,w+.129,d+.111,.318,.638)
       box(x,0,z,w+.111,.158,d+.109,dark,0,0,true)
       if(n>1)box(x+w*.5-.164,0,z+d*.5,.376,h*.718,.161,tone,3)
       ;(p.plant??=[]).push(s)
     }
     stats.fans+=n*(bank?2:1)
   }
   // A low enclosed cooling bank with adjacent intake, duct transition,
   // paired service lines and a rubber service mat. The whole assembly
   // occupies one clearance box, including the apron. Relative sizes are
   // varied within a fabricated family. No inference of equipment type
   // or exact position from the aerial image is implied.
   function mechanical(p){
     if(!(p.signal||p.working)||p.area<236||p.type===2||p.type===8||p.feature||p.deck)return false
     const commercial=p.type===4||p.type===6||p.type===7
     const scale=min(1.48,p.W/10,p.D/5.1,commercial?.987+(p.seed%6)*.093:.819+(p.seed%5)*.068)
     if(scale<.776)return false
     const s=p.site(scale*7.92,scale*4.54,7,.356)
     if(!s)return false
     const {deck,box,soil}=faceSet(p)
     const sx=scale*(p.seed%2?1:-1),sz=scale*(p.seed%3?1:-1)
     const X=u=>s.x+sx*u,Z=v=>s.z+sz*v
     const part=(x,y,z,w,h,d,c,side,top)=>box(X(x),scale*y,Z(z),scale*w,scale*h,scale*d,c,side,top)
     const lid=(x,y,z,w,d,c,map)=>deck(X(x),Z(z),scale*w,scale*d,scale*y,c,map)
     const body=[0xdadbd6,0xa4afaa,0xa7abae,0xd1c9bc][(p.seed>>3)%4]
     const n=commercial&&p.seed%4?3:2,high=.956+(p.seed%4)*.176
     const start=far?0:.179
     if((p.seed>>4&3)===1||!commercial&&p.seed%3===1){
       // Two narrow package units sharing a central galvanized trunk.
       // Louvered ends, rails and disconnect boxes are visible from a
       // neighboring window. In flight the major silhouettes carry over.
       soil(s.x,s.z,scale*6.66,scale*3.41,.54,.57)
       lid(0,.016,0,6.83,3.81,0x8e8c89,18)
       for(let i of [-1,1]){
         const x=1.949*i,y=i===1?.903:1.259
         part(x,.027,.262,2.226,y,2.186,body,23,17)
         lid(x,y+.054,.264,1.927,1.947,white,1)
         if(!far){
           for(let t of [-.65,.65])part(x+t,.023,.264,.227,.184,2.66,0x777675,10,10)
           part(x,.327,1.398,.642,.568,.124,0xcec4b8,3,10)
         }
       }
       part(0,.126,.286,1.683,.493,.793,0xc2c1b9,17,17)
       if(!far){
         part(0,.173,-.826,.73,.496,1.441,0xb8b8b2,17,17)
         part(0,.027,-1.345,1.102,.771,.772,0x777e7e,2,3)
         for(let z of [-1.348,-1.157])part(-1.749,.163,z,2.514,.117,.126,0xb3b4ab,10,10)
       }
       stats.fans+=2;stats.banks++
       return true
     }
     // Black membrane flashing, steel pad and a shallow louvered case.
     soil(s.x,s.z,scale*7.46,scale*3.94,.55,.58)
     lid(0,.019,0,7.83,4.391,0xa7a39d,18)
     if(!far)part(0,.027,-.174,7.586,.15,3.685,0x7a7770,10,18)
     part(-1.421,start,-.366,4.231,high-start,2.162,body,19,17)
     part(2.361,start,-.359,1.983,.916-start,2.131,0xbab6a8,23,3)
     const diameter=n===3?1.281:1.682
     for(let i=0;i<n;i++)lid(-1.421+(i-(n-1)*.5)*(3.996/n),high+.024,-.366,diameter,diameter,white,1)
     lid(2.361,.936,-.359,1.386,1.693,0xc2c0b7,23)
     lid(.017,far?.042:.197,1.372,6.853,.755,0xb1a997,21)
     if(!far){
       part(1.018,.307,-.333,.685,.492,1.172,0xd0d1c5,17,17)
       for(let z of [-1.744,-1.562]){
         part(-.073,.379,z,6.926,.117,.113,0xb5b4a9,10,10)
         for(let j of [-1.846,1.783])part(j,.174,z,.149,.216,.152,0x777c7b,10,10)
       }
       part(2.693,.173,.848,.91,.908,.294,0x939690,2,3)
       part(-3.191,.177,.918,.36,.446,.299,0x9a9c95,5,3)
       for(let t of [-1.341,.614])part(-1.421,high+.004,t,4.28,.081,.089,steel,10,10)
     }
     stats.fans+=n;stats.banks++
     return true
   }
   function skylight(p){
     const d=min(p.D*.36,p.narrow?.929+.237*((p.seed>>>5)&3):1.959)
     const w=min(p.W*.34,p.narrow?1.305+.346*((p.seed>>>18)&7):4.784)
     const s=p.site(w,d,5)
     if(!s)return
     const {x,z}=s,{point,box,soil}=faceSet(p)
     const l=x-w*.5,r=x+w*.5,a=z-d*.5,b=z+d*.5
     const y=.255,H=p.narrow?.273+d*.256:.622+d*.14
     soil(x,z,w,d)
     if(p.narrow&&(p.seed&128)){
       // Low glazed curb, sometimes used instead of a full ridge light.
       box(x,0,z,w,y,d,steel,0,8)
       if(!far&&w>2.3)box(x,y,z,.058,.072,d+.025,dark)
       stats.lights++
       return
     }
     box(x,0,z,w,y,d,steel,0,0,true)
     face(point(l,y,b),point(r,y,b),point(r,H,z),point(l,H,z),white,8)
     face(point(r,y,a),point(l,y,a),point(l,H,z),point(r,H,z),white,8)
     for(const e of [l,r])face(point(e,y,a),point(e,y,b),point(e,H,z),null,steel)
     stats.lights++
   }
   function terrace(p){
     const w=min(8.245,p.W*.43),d=min(6.297,p.D*.57)
     if(w<3.45||d<2.6)return
     const s=p.site(w+.116,d+.116,6)
     if(!s)return
     const {x,z}=s,{point,box,soil}=faceSet(p)
     soil(x,z,w,d,.29,.44)
     box(x,0,z,w,.146,d,0xddd5c6,0,12)
     if(!far){
       for(const v of [1,-1]){
         const Z=z+d*v*.5,L=x-w*.5,R=x+w*.5
         face(point(L,.147,Z),point(R,.147,Z),point(R,1.148,Z),point(L,1.148,Z),white,13)
         const a=x-w*.16,b=Z-.274*v
         box(a,.146,b,w*.56,.582,.482,0xe9e5d2,12,14)
         for(let i=0;i<2;i++){
           let z0=b+.166*(i===0?-1:1),z1=2*b-z0
           face(point(a-w*.28,.714,z0),point(a+w*.28,.714,z0),point(a+w*.28,1.67,z1),point(a-w*.28,1.67,z1),white,22)
         }
         const U=x+w*.5*v
         face(point(U,.145,z-d*.5),point(U,.145,z+d*.5),point(U,1.148,z+d*.5),point(U,1.148,z-d*.5),white,13)
       }
       box(x+w*.224,.146,z,.714,.356,d*.48,white,12,12)
     }
     stats.terraces++
   }
   function stack(p){
     const {box,deck,soil}=faceSet(p)
     const s=p.site(1.37,.819,7)
     if(!s)return
     const {x,z}=s,h=.815+(p.seed%7)*.118
     soil(x,z,1.23,.66)
     box(x,0,z,1.23,h,.661,0x986a57,9,0,true)
     box(x,h-.046,z,1.33,.16,.767,steel)
     for(let u of [-.279,.279])deck(x+u,z,.443,.443,h+.126,dark,15)
     stats.flues++
   }
   function array(p){
     const {point,soil}=faceSet(p)
     const dx=p.ux,dz=p.uz
     // Tilt toward the most southerly local axis. Keep an access gap.
     const ux=.539*dx+.842*dz,uz=.842*dx-.539*dz
     const swap=abs(ux)>abs(uz),sign=Math.sign(swap?ux:uz)||1
     for(let n=p.area>725?4:p.area>265?3:2;n>=1;n--){
       const w=4.22,d=n*2.53-.37
       const s=p.site(swap?d:w,swap?w:d,10+n)
       if(!s)continue
       const t=(x,y,z)=>swap?point(s.x+z*sign,y,s.z+x):point(s.x+x,y,s.z+z*sign)
       for(let i=0;i<n;i++){
         const Z=-d*.5+2.53*i,L=-w*.5,R=w*.5
         face(t(L,.27,Z+2.16),t(R,.27,Z+2.16),t(R,.714,Z),t(L,.714,Z),white,16)
         for(let e of [L+.35,R-.35]){
           face(t(e,0,Z+.117),t(e,0,Z+2.04),t(e,.286,Z+2.04),t(e,.694,Z+.117),steel,6)
         }
         if(!far)face(t(L,.636,Z),t(R,.636,Z),t(R,.713,Z),t(L,.713,Z),steel)
       }
       soil(s.x,s.z,s.w,s.d,.33,.355)
       stats.arrays++;return true
     }
   }
   function garden(p){
     const {point,box,soil}=faceSet(p)
     for(let i=0;i<2;i++){
       const w=min(i?4.3:10.17,p.W*.53),d=min(i?2.45:5.77,p.D*.61)
       const s=p.site(w+.11,d+.11,21+i)
       if(!s)continue
       const {x,z}=s
       soil(x,z,w,d)
       box(x,0,z,w,.24,d,0xd9d6ba,10,20)
       if(!far){
         const l=x-w*.5+.21,r=x+w*.5-.21,a=z-d*.5+.16
         for(let i=0;i<2;i++){
           const u=a+i*.213,v=a+(1-i)*.213
           face(point(l,.234,u),point(r,.234,u),point(r,1.27,v),point(l,1.27,v),white,22)
         }
         box(x,.207,z+d*.31,w*.933,.112,.462,0xb1aa94,0,21)
       }
       stats.gardens++;return true
     }
   }
   function services(p){
     const {box,soil}=faceSet(p)
     const A=p.core
     // Rectangular ducts stay on the shell. Either find an orthogonal
     // bend clear of the other fixtures or terminate at a local roof curb.
     const free=(s,B)=>{
       for(const o of p.boxes)if(o!==B&&o!==A&&abs(o.x-s.x)<o.a+s.a&&abs(o.z-s.z)<o.b+s.b)return false
       return p.fits(s.x,s.z,s.a+.13,s.b+.13)
     }
     const run=(x,z,u,v)=>({x:(x+u)*.5,z:(z+v)*.5,a:abs(x-u)*.5+.372,b:abs(z-v)*.5+.372})
     if(A&&p.plant)for(let B of p.plant){
       if(abs(A.x-B.x)+abs(A.z-B.z)>25)continue
       for(let [x,z] of [[A.x,B.z],[B.x,A.z]]){
         const segments=[run(B.x,B.z,x,z),run(x,z,A.x,A.z)]
         if(!segments.every(s=>free(s,B)))continue
         for(let i=0;i<2;i++){
           const s=segments[i],w=s.a*2-.258,d=s.b*2-.258
           p.boxes.push(s)
           if(w+d<1.36)continue
           box(s.x,.069,s.z,w,.353-i*.041,d,0xc8c8bd,17,17)
           soil(s.x,s.z,w,d,.222,.58)
         }
         box(x,.027,z,.609,.452,.59,0xb6b8b9,17,3)
         stats.ducts++
         return
       }
     }
     if(p.plant?.length){
       const B=p.plant[0]
       for(let i of [1,-1]){
         const x=B.x+(B.w*.5+2.6)*i,s=run(B.x,B.z,x,B.z)
         if(A&&abs(A.x-s.x)<A.a+s.a&&abs(A.z-s.z)<A.b+s.b||!free(s,B))continue
         box(s.x,.072,s.z,s.a*2-.28,.308,.484,0xbfc3c2,17,17)
         box(x,0,s.z,.58,.459,.578,0xc8c2b7,3,17)
         soil(s.x,s.z,s.a*2-.226,.521,.23,.59)
         p.boxes.push(s)
         stats.ducts++;return
       }
     }
   }
   function paths(p){
     const A=p.core
     if(!A)return
     const {deck,point}=faceSet(p)
     const x=A.x+(A.w-.23)*.24,z=A.z+(A.d-.23)*.5+.061
     for(let d of [5.84,3.64,1.77]){
       let v=z+d*.5
       if(!p.fits(x,v,.491,d*.5))continue
       if(p.boxes.some(b=>b!==A&&abs(b.x-x)<b.a+.491&&abs(b.z-v)<b.b+d*.5))continue
       face(point(x-.46,.025,z),point(x-.46,.025,z+d),point(x+.46,.025,z+d),point(x+.46,.025,z),0xa89d8c,21)
       p.boxes.push({x,z:v,a:.491,b:d*.5})
       stats.paths++
       break
     }
     // Saturated weatherproofing patches and bowl drains.
     const s=p.site(.811,.811,18,.316)
     if(s){
       deck(s.x,s.z,.801,.801,.016,0x6c6660,18)
       deck(s.x,s.z,.419,.419,.041,0x716654,15)
       stats.drains++
     }
   }
   // A rain hood on a round exhaust stack, with a flashing boot below.
   function exhaust(p,i){
     const s=p.site(1.041,.996,i,.299)
     if(!s)return
     const {x,z}=s,{point,box,soil}=faceSet(p)
     const h=.448+.118*((p.seed+i)%5)
     const pivot=point(x,h+.324,z)
     soil(x,z,.879,.839,.31,.56)
     box(x,0,z,.771,.187,.731,0x736e66,0,17)
     const t=(a,y,r)=>point(x+cos(a)*r,y,z+sin(a)*r)
     for(let j=0;j<8;j++){
       const a=j*PI*.25,b=a+PI*.25
       face(t(b,.182,.224),t(a,.182,.224),t(a,h,.229),t(b,h,.229),steel,5,.35,.72,.54)
       face(t(b,h,.233),t(a,h,.233),t(a,h+.18,.361),t(b,h+.18,.361),dark,23)
       face(t(b,h+.18,.38),t(a,h+.18,.38),pivot,null,0xe1dfd3)
     }
     stats.hoods++
   }
   function parapet(p,left){
     const high=p.type===2?.368:p.type===7?.861:.537
     const tone=[0xa8a299,0x919190,0x8d7c70,0xc1b8a7][p.seed%4]
     const {edge,point}=p
     for(let i=0,j=edge.length-1;i<edge.length&&left>=(far?2:8);j=i++){
       let [x,z]=edge[i],[u,v]=edge[j],dx=u-x,dz=v-z,l=hypot(dx,dz)
       if(l<(far?5.21:1.56))continue
       const ax=dx/l,az=dz/l,nx=-az*p.sign,nz=ax*p.sign
       const cx=(x+u)*.5+.146*nx,cz=(z+v)*.5+.146*nz
       for(const gap of [.207,.733]){
         const w=.5*l-gap
         if(w<.42||!p.fits(cx,cz,w,.092,ax,az))continue
         const t=(a,b,h)=>point(cx+a*w*ax+b*.081*nx,h,cz+a*w*az+b*.081*nz)
         face(t(-1,-1,0),t(1,-1,0),t(1,-1,high),t(-1,-1,high),tone,10,0,1,.688)
         if(!far){
           face(t(-1,-1,high),t(1,-1,high),t(1,1,high),t(-1,1,high),tone,10)
           face(t(1,1,0),t(-1,1,0),t(-1,1,high),t(1,1,high),tone,10,0,1,.34)
           // Check the inward strip separately at reentrant corners.
           if(!p.signal&&w>1.2&&p.fits(cx+.77*nx,cz+.77*nz,w,.736,ax,az)){
             b.shadow(t(-1,.51,.012),t(1,.51,.012),t(1,18.55,.012),t(-1,18.55,.012),max(w/.42,1),1,-.587)
           }else if(p.fits(cx+.263*nx,cz+.263*nz,w,.228,ax,az)){
             b.shadow(t(-1,-1,.009),t(1,-1,.009),t(1,6,.009),t(-1,6,.009),max(w/.42,1),1,.53)
           }
         }else if(!p.signal&&w>3.8&&left>=4){
           // The high-flight pass previously had only a vertical face,
           // invisible from directly overhead. A coping strip gives the
           // roof a real outline even at a steep view angle.
           face(t(-1,-1,high),t(1,-1,high),t(1,1.13,high),t(-1,1.13,high),tone,10)
           left-=2
         }
         left-=far?2:8;stats.coping++
         break
       }
     }
   }
   return {tank,house,hvac,mechanical,skylight,terrace,stack,parapet,array,garden,services,paths,exhaust}
 }
 // Geometry already caps the survey stages. Reuse the same outlines
 // directly from the loaded tile so there is no second mesh at a terrace.
 function ledges(k,lots,detail,far){
   const out=[],rows=new Map()
   let caps
   for(let c of k.world?.live?.values()||[])if(c.lots===lots){
     for(let r of c.data.b||[])if(r[16]?.length>1)rows.set(+r[0],r[16])
     caps=c.group?.children.find(o=>o.name==='Rooftops '+c.id)?.geometry.attributes.position.array
     break
   }
   function decode(raw){
     let points=[]
     for(let i=0;i<raw.length;i+=2)points.push([raw[i]*.01,raw[i+1]*.01])
     return points
   }
   // Some commercial towers have a modeled setback without a separate
   // height survey. Read only complete, matching horizontal cap sequences.
   // This avoids duplicating the geometry builder's inferred heights and
   // never raises equipment over an open courtyard or a cutout.
   function inferred(l){
     if(!caps||!l.roof||l.holes.length||l.clearance||l.h<52||l.roof===l.shape||
        l.roof.length!==l.shape.length||l.shape.length>80)return null
     const n=l.shape.length,[x,z]=l.shape[0]
     for(let i=0;i+6*n<=caps.length;i+=3){
       if(abs(caps[i]-x)>.003||abs(caps[i+2]-z)>.003)continue
       const tiers=[]
       for(let t=0;t<5&&i+(t+1)*n*3<=caps.length;t++){
         const start=i+t*n*3,y=caps[start+1],h=y-l.base
         if(h<3||h>l.h+.005||t&&h<=tiers[t-1].h)return null
         const shape=[],final=abs(h-l.h)<.005,target=final?l.roof:!t?l.shape:null
         for(let j=0;j<n;j++){
           const a=start+j*3,X=caps[a],Z=caps[a+2]
           if(caps[a+1]!==y||target&&(abs(X-target[j][0])>.003||abs(Z-target[j][1])>.003))return null
           shape.push([X,Z])
         }
         tiers.push({h,roof:shape,roofHoles:[]})
         if(final)return tiers.length>1?tiers:null
       }
       return null
     }
     return null
   }
   for(let l of lots){
     let stages=rows.get(+l.id)
     if(stages?.length>40||l.h<8)continue
     const measured=detail&&detail.zone(l.x0,l.z0)>=0
     const broad=(l.x1-l.x0)*(l.z1-l.z0)>535&&l.type!==8&&l.type!==2
     if(far&&!measured&&!broad)continue
     let tiers
     if(stages){
       const first=min(...stages.map(s=>s[0]))
       tiers=[{h:first*.01,roof:l.shape,roofHoles:l.holes}]
       for(let [e,p,voids,base] of stages)if(e>first&&base)tiers.push({h:e*.01,roof:decode(p),roofHoles:voids.map(decode)})
     }else{
       if(!broad||measured)continue
       tiers=inferred(l)
       if(!tiers)continue
     }
     // Several survey plates can carry the same small penthouse through
     // stacked heights. Reserve space for a large exposed podium first.
     const byArea=measured||broad
     if(byArea)for(const t of tiers){
       let twice=0
       for(let i=0,j=t.roof.length-1;i<t.roof.length;j=i++){
         const [x,z]=t.roof[i],[u,v]=t.roof[j]
         twice+=x*v-z*u
       }
       t.rank=abs(twice)+t.h
     }
     let need=far&&!measured?1:2
     for(let s of tiers.sort(byArea?(a,b)=>b.rank-a.rank:(a,b)=>b.h-a.h)){
       if(s.h>=l.h-.024||s.h<4.5||s.h<=l.clearance)continue
       const p=plate({...l,...s},detail)
       if(!p||p.area<112||min(p.W,p.D)<4||p.edge.length>120)continue
       if(far&&!measured&&p.area<402)continue
       for(let u of tiers)if(u.h>s.h+.01)p.blocking.push(u.roof.map(p.local))
       if(byArea){
         if(!p.site(2.114,1.402,9,.243))continue
         p.boxes.length=0
       }
       p.source=l
       p.priority=p.area*.4+s.h
       out.push(p)
       if(!--need)break
     }
   }
   return out.sort((a,b)=>b.priority-a.priority)
 }
 window.CityRoofs=function CityRoofs(k){
   const detailField=window.CityRoofDetail?.(k)
   const T=k.T,surface=membrane(T,detailField),live=new Map(),budget=k.eco?5300:7850,cache=scratch(budget)
   // Ordinary street tiles complete in the caller's stack. A staged
   // landmark can be interrupted by those tiles or a different landmark
   // at any pass. Keep their unfinished typed pages completely separate.
   let plant,occlusion,painting,spare
   const layers=[],pending=new Map()
   function release(group){
     const page=pending.get(group)
     if(page){pending.delete(group);spare=page}
   }
   function dispose(group){
     if(!group){
       for(const g of live.keys())dispose(g)
       pending.clear();layers.length=0;spare=null;painting?.dispose()
       plant?.dispose();occlusion?.dispose();surface.dispose();detailField?.dispose();return
     }
     release(group)
     const obj=live.get(group)
     if(!obj)return
     obj.removeFromParent();obj.traverse(o=>o.geometry?.dispose());live.delete(group)
   }
   // One sheet for the whole city. A superseded request leaves the next
   // one a complete sequence of remaining layers and the same random
   // stream. Never attach the material until the last layer is finished.
   function plantSheet(phased=false){
     if(plant)return
     painting ||= equipment(k,layers)
     const start=phased?performance.now():0
     while(layers.length){
       layers.shift()()
       if(phased&&layers.length&&performance.now()-start>=1.8){
         k.phases(function plantLayer(){plantSheet(true)})
         return
       }
     }
     plant=painting;painting=null
   }
   function tile(lots,group,detail=0){
     dispose(group)
     if(!lots?.length||detail>1)return
     const far=detail===1,limit=far?2000:budget,root=group.parent
     const staged=k.isStaging?.()&&(lots.length>12||!plant)
     const list=[]
     for(const lot of lots){
       if(lot.dedicatedRoof)continue
       const p=plate(lot,detailField)
       if(!p)continue
       const count=tanks.get(p.id)||0
       // An enclosed tank is common on recent curtain-wall construction.
       p.tank=count&&lot.h>=14&&lot.h<154&&lot.type!==7&&!(lot.type===6&&lot.year>1975)?count:0
       p.utility=p.type===0||p.type===6||p.type===7||p.type===9
       p.feature=features.get(p.id)||0
       p.deck=!p.feature&&!p.utility&&p.area>102&&p.seed%8===0
       p.sky=p.type===3||p.type===0||p.type===2&&p.seed%3===0
       if(p.narrow)p.sky=(p.seed>>>6)%9<(lot.year<1946?5:2)
       p.priority=(p.tank?1500:0)+(p.feature?650:0)+min(500,p.area*.37)+min(110,lot.h)+p.seed%41
       list.push(p)
     }
     const extra=k.eco?[]:ledges(k,lots,detailField,far)
     if(!list.length&&!extra.length)return
     let page=cache
     // Some consumers own a plain group. Geometry disposal on its own
     // would miss an interrupted placement pass before the first mesh.
     k.onStageCancel?.(()=>dispose(group))
     if(staged){
       page=spare||scratch(budget)
       spare=null
       pending.set(group,page)
     }
     const b=batch(T,page),stats={tanks:0,fans:0,houses:0,flues:0,lights:0,terraces:0,coping:0,arrays:0,gardens:0,paths:0,drains:0,ducts:0,ledges:0,hoods:0,banks:0}
     const add=place(b,far,stats)
     function roofClearance(){
       list.sort((a,b)=>b.priority-a.priority)
       // Avoid placing equipment inside an overlapping taller building.
       for(const p of list.concat(extra)){
         const l=p.source||p.lot
         for(const q of lots)if(q!==l&&q.base+q.h>=p.level&&q.x0<l.x1&&q.z0<l.z1&&q.x1>l.x0&&q.z1>l.z0&&q.shape)
           p.blocking.push(q.shape.map(p.local))
       }
     }
     function roofFeatures(){
       // Separate passes distribute detail before secondary equipment.
       const tankCost=far?32:144
       for(const p of list)if(p.tank&&b.count()+tankCost<=limit)add.tank(p,0)
       for(const p of list)if(p.tank>1&&p.area>395&&b.count()+tankCost<=limit*.68)add.tank(p,1)
       for(const p of list)if(p.feature){
         if(b.count()+106>limit*.86)break
         if(p.feature&1)add.array(p)
         if(p.feature&2)add.garden(p)
         else if(p.feature&4)add.terrace(p)
       }
     }
     function roofHouses(){
       for(const p of list){
         if(b.count()+60>limit*.82)break
         const before=b.count()
         if(p.narrow&&p.sky&&(p.seed&32))add.skylight(p)
         else if(p.area>125&&p.type!==9||p.utility&&p.area>64)add.house(p)
         else if(p.sky)add.skylight(p)
         else add.hvac(p,0)
         if(before===b.count()&&!far)add.hvac(p,0)
       }
     }
     function roofDeck(){
       for(const p of list){
         if(b.count()+60>limit*(far?.89:.717))break
         if(p.deck)add.terrace(p)
         else if(p.sky&&p.area>125&&!(p.narrow&&(p.seed&32)))add.skylight(p)
         else if(p.narrow&&p.lot.year<1946&&(p.seed&4096))add.stack(p)
         else if(!far||p.utility||p.area>255)add.hvac(p,1)
       }
     }
     function roofLedges(){
       for(const p of extra){
         if(b.count()+(far?76:220)>limit*(far?.873:.726))break
         const before=b.count()
         if(p.area>310&&p.seed%4===0&&!far&&!((p.signal||p.working)&&p.area>891))add.terrace(p)
         else if((p.signal||p.working)&&p.area>280)add.mechanical(p)
         if(before===b.count())add.hvac(p,1)
         if((p.signal||p.working)&&p.area>891&&b.count()+105<limit*(far?.87:.714)){
           add.hvac(p,2)
           if(!far)add.services(p)
         }
         add.parapet(p,40)
         if(before!==b.count())stats.ledges++
       }
     }
     function roofDucts(){
       if(!far)for(const p of list){
         if(b.count()+88>limit*.751)break
         if(p.type===2||p.type===1&&p.lot.year<1920&&p.seed%2===0)add.stack(p)
         else if(p.area>213&&!((p.signal||p.working&&!k.eco)&&p.area>380&&p.seed%3&&b.count()+221<limit*.751&&add.mechanical(p)))add.hvac(p,2)
         if(p.area>531)add.hvac(p,3)
       }
     }
     function roofServices(){
       if(!far&&!k.eco)for(const p of list){
         if(b.count()+44>limit*.805)break
         add.services(p)
         add.paths(p)
       }
     }
     function roofParapets(start=0,end=list.length){
       let left=list.length-start
       for(let i=start;i<end;i++){
         const p=list[i]
         const quota=min(limit-b.count(),max(far?12:32,min(far?36:72,floor((limit-b.count())/left))))
         left--
         if(quota<2)break
         add.parapet(p,quota)
       }
     }
     function roofExhaust(){
       if(!far&&!k.eco)for(const p of list){
         if(b.count()+112>limit)break
         if(p.area>700)add.hvac(p,4)
         if(p.area>217||p.seed%3===0)add.exhaust(p,24)
         else if(!p.core&&p.type!==7)add.stack(p)
       }
     }
     function finishRoof(){
       if(!b.count()){release(group);return}
       occlusion ||= contact(T)
       const mesh=b.mesh(plant,occlusion)
       release(group)
       if(!far&&!k.eco){
         const returns=window.CityApartmentReturns?.(k,lots,root)
         if(returns)mesh.add(returns)
       }
       mesh.userData.roofStats=stats
       live.set(group,mesh);group.add(mesh)
     }
     if(staged){
       k.phases(roofClearance,roofFeatures,roofHouses,roofDeck)
       if(extra.length)k.phases(roofLedges)
       if(!far)k.phases(roofDucts)
       if(!far&&!k.eco)k.phases(roofServices)
       for(let i=0;i<list.length;i+=24)k.phases(function roofEdges(){
         roofParapets(i,Math.min(i+24,list.length))
       })
       if(!far&&!k.eco)k.phases(roofExhaust)
       if(!plant)k.phases(function equipmentFinish(){if(b.count())plantSheet(true)})
       k.phases(finishRoof)
     }else{
       roofClearance();roofFeatures();roofHouses();roofDeck();roofLedges()
       roofDucts();roofServices();roofParapets();roofExhaust()
       if(!plant&&b.count())plantSheet()
       finishRoof()
     }
   }
   return {tile,dispose,surface}
 }
})()
