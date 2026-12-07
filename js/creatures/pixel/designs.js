// Diseño de cada especie (por id): arquetipo de cuerpo + rasgos. "rasgo@n" = desde la etapa n.
// Arquetipos en arch-a/arch-b.js, rasgos en features.js. "tall" = patas largas (cuadrúpedos).
const DESIGN = {};
const DESIGN_DEF = { arch: 'blob', feats: [] };
`1 quad leaf,spots
2 quad leaf,spots,bulb
3 quad leaf,spots,flower,tall
4 biped flametail
5 biped flametail,horn
6 drake flametail,wings,horns
7 blob fins
8 shell fins
9 shell fins,frost
10 bird
11 bird mane
12 bird mane,horn
13 quad ears
14 quad ears,tall,stripes
15 worm antenna
16 ball spots
17 bug wings,antenna
18 worm spikes,antenna
19 ball spikes
20 bug stripes,antenna,horn
21 quad ears,bolt
22 quad ears,bolt,tall
23 rock
24 rock spikes
25 rock spikes,fist
26 blob ears,gem
27 fat ears,gem
28 star
29 star gem
30 snake spots
31 snake fins,spots
32 quad horn
33 quad horn,spikes
34 quad spikes
35 quad spikes,horn
36 fat spikes,horn
37 blob long,wings
38 fat long,wings
39 quad ears,flametail
40 quad ears,flametail,mane,tall
41 blob long,spots
42 fat long,spots
43 bug long,wings
44 bug long,wings,fins
45 shroom
46 shroom spots
47 shroom spots,crown
48 shroom antenna
49 shroom antenna,spikes
50 bug antenna,wings
51 bug antenna,wings,stripes
52 quad ears,stripes
53 quad ears,tall,gem
54 bird mane
55 bird mane,gem
56 biped fist,ears
57 biped fist,ears,mane
58 quad ears,flametail
59 quad ears,flametail,mane,tall
60 blob fins,spots
61 blob fins,fist
62 fat fins,fist
63 biped ears,gem
64 biped long,gem
65 biped long,gem,mane
66 biped fist
67 biped fist,mane
68 fat fist,stripes
69 sprout
70 sprout leaf
71 sprout leaf,flower
72 jelly
73 jelly spikes
74 rock
75 rock fist,spikes
76 quad mane,tall,flametail
77 quad mane,tall,flametail,horn
78 fat ears
79 fat ears,gem
80 ball horns
81 ball horns,spikes
82 bird ears
83 bird horns
84 bird horns,mane
85 blob fins
86 blob fins,horn,frost
87 blob spots
88 fat spots,spikes
89 shell
90 shell spikes
91 ghost
92 ghost horns
93 ghost horns,spikes
94 snake spikes,spots
95 quad long,gem
96 quad long,gem,tall
97 crab
98 crab spikes
99 ball bolt
100 ball bolt,spikes
101 ball spots
102 sprout leaf,flower
103 blob horns
104 fat horns,spikes
105 biped fist
106 biped fist,stripes
107 fat mane
108 ball spikes
109 ball spikes,spots
110 quad horn
111 quad horn,tall,spikes
112 blob gem,spots
113 sprout leaf,spikes
114 fat ears,fist
115 snake fins
116 drake fins,horn
117 fish fins
118 fish fins,horn
119 biped gem,mane
120 bug wings,horns
121 biped frost,mane
122 biped bolt,horns,fist
123 biped flame,fist
124 bug horns,spikes
125 quad horns,tall
126 fish
127 drake fins,wings
128 drake fins,frost
129 blob
130 quad ears,mane
131 quad ears,mane,gem,tall
132 ball gem,spikes
133 shell
134 shell horns,spikes
135 crab horns
136 crab horns,spikes,fist
137 drake wings,horn
138 fat ears,stripes
139 bird mane,frost,wings
140 bird mane,bolt
141 bird mane,flame
142 snake horns
143 snake horns,fins
144 drake wings,horns,crown
145 quad frost
146 quad frost,horn,tall
147 rock flame
148 rock flame,spikes
149 ghost horns,spikes
150 biped gem,mane,horns
151 fat gem,ears`.split('\n').forEach(l => {
  const [id, arch, f = ''] = l.trim().split(' ');
  const parse = x => { const [n, m] = x.split('@'); return { n, min: +m || 0 }; };
  DESIGN[+id] = { arch, feats: f ? f.split(',').map(parse) : [] };
});
