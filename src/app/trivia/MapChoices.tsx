"use client";

import { useId } from "react";
import { questions } from "@/content/trivia";
import "./atlas.css";

type Point = [number, number];
type Plate = { name: string; pins: Point[]; areas?: readonly string[]; illustration: React.ReactNode };

// The local scenes are illustrated, not to scale. Coordinates are in the artwork's
// 420 × 252 viewBox. Letter order always matches the answer array.
const ink = "#37472e", olive = "#718648", cream = "#fff5da", coral = "#ca543a", gold = "#e8b04d";

function Grove({ x, y, autumn = false }: { x: number; y: number; autumn?: boolean }) {
  return <g transform={`translate(${x} ${y})`} fill={autumn ? "#9878ab" : olive}>
    <path d="M-12 7q4-34 10 0M-4 9Q3-33 8 9M8 8q4-28 9 0" />
    <path d="M-7 3v9M2 3v11M12 5v8" stroke={ink} strokeWidth="1.6" />
  </g>;
}

function Boat({ x, y }: { x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`}>
    <path d="M-21 1H20L13 9H-14Z" fill={coral} stroke={ink} />
    <path d="M-3-26V0M-3-21V-2H-18ZM0-24Q8-12 16-2H0Z" fill={cream} stroke={ink} />
    <path d="M-3-26l11 2-11 4Z" fill={gold} />
    <path d="M-27 9q7 5 14 0t14 0t14 0t14 0" stroke={cream} strokeWidth="2.5" fill="none" />
  </g>;
}

function Peaks({ x, y }: { x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`}>
    <path d="M-36 11l21-25L-5-2 7-23 26 1 33-6 46 10Z" fill={olive} />
    <path d="M-15-14l10 12 12-21-4 19 11 14h-31l8-12Z" fill={ink} />
    <path d="M-22-6l7-8 5 6-4-1-2 3-2-2ZM0-11l7-12 8 10-6-2-3 4-2-3Z" fill={cream} />
  </g>;
}

function CapeTown({ meet }: { meet: boolean }) {
  return <>
    <path fill="#e6d5a4" stroke={cream} strokeWidth="6" d="M251-6Q260 21 233 32L218 48 192 50 181 64 155 59Q106 74 107 103L114 124 98 149Q93 164 115 174L135 177 144 195 124 210 140 230 158 256H222Q208 233 233 215Q301 190 343 235L346 256H425V-6Z" />
    <path d="M334 0Q350 79 282 111Q252 145 308 180L420 152V0Z" fill="#c7cd93" />
    <path stroke={cream} strokeWidth="5" fill="none" d="M416 48Q307 107 192 92T123 142M385 254Q322 146 242 131T181 80M282-4Q292 75 216 107T176 213L189 252M406 124Q298 114 262 203" />
    <path stroke="#a48657" strokeDasharray="4 4" strokeWidth="1.4" fill="none" d="M416 48Q307 107 192 92T123 142M385 254Q322 146 242 131T181 80" />
    <path d="M95 134Q120 94 132 124L145 117 160 85 230 84 236 103 250 97 272 142 183 151Z" fill={olive} stroke={ink} strokeWidth="1.6" />
    <path d="M153 121L161 86H229L214 107L195 99L183 120L175 103Z" fill={ink} />
    <path d="M118 120L126 107 137 117M162 86H229" fill="none" stroke={cream} strokeWidth="3" />
    <Grove x={387} y={71} /><Grove x={375} y={165} /><Grove x={158} y={218} />
    {meet ? <>
      <Boat x={60} y={103} />
      <g fill={cream} stroke={ink} strokeWidth="1.6">
        {/* School near Newlands and Wynberg, church further east in Kenwyn. */}
        <g transform="translate(-35 53)">
          <path d="M270 50h44v23h-44Z" />
          <path fill={coral} d="M267 50L292 34 317 50Z" />
          <path d="M292 35V21l13 4-13 5" fill={gold} />
          <path d="M281 56v10m11-10v17m10-17v10" strokeWidth="5" />
        </g>
        <g transform="translate(116 -47)">
          <path d="M210 164V132L224 116 239 132V164ZM239 142H258V164H239" />
          <path fill={coral} d="M204 134L224 109 244 134Z" />
          <path d="M224 109V96M218 101H230M224 148V164" strokeWidth="3" />
        </g>
        <g transform="translate(-93 -148)">
          <path d="M352 219V190H366V182H381V199H394V219Z" fill="#dc9676" />
          <path d="M359 196V214M373 188V214M387 203V214" strokeWidth="5" strokeDasharray="5 4" />
        </g>
        <g transform="translate(-175 13)">
          <path d="M296 132L289 162M307 123L289 162M318 134L289 162" fill="none" />
          <g fill={coral}><ellipse cx="295" cy="125" rx="10" ry="13"/><ellipse cx="316" cy="129" rx="10" ry="13" /></g>
          <ellipse cx="307" cy="111" rx="10" ry="13" fill={gold} />
        </g>
      </g>
    </> : <>
      <Boat x={60} y={104} />
      <g transform="translate(102 189) rotate(16)">
        <path d="M-25 14L-5 3 28 9 11 22Z" fill={cream} />
        <path d="M0-12V14" stroke={ink} strokeWidth="3" />
        <path d="M-25-10Q-4-41 24-10Z" fill={coral} />
        <path d="M-10-10Q-1-38 8-10Z" fill={cream} />
      </g>
      <g stroke={ink} strokeWidth="1.6" fill={cream}>
        <path d="M293 70H340V103H293Z" />
        <path d="M289 72L295 59H338L344 72Z" fill={coral} />
        <path stroke={cream} strokeWidth="5" d="M302 60L299 71M315 60V71M328 60L331 71" />
        <path d="M300 80H316V93H300ZM323 80H334V103H323Z" fill={olive} />
      </g>
      <Peaks x={349} y={191} />
      <path d="M218 132Q238 139 229 168T268 194" fill="none" stroke={coral} strokeWidth="2" strokeDasharray="4 4" />
    </>}
  </>;
}

function Joburg() {
  return <>
    <path fill="#efdebc" d="M0 0H420V252H0Z" />
    <path fill="#c3cd99" d="M0 128L107 50 157 69 33 151ZM221 0Q138 37 187 124L276 232 346 188 204 99 270 0ZM17 223L156 166 209 252H64Z" />
    <path d="M133 252Q136 201 165 178T161 93Q141 61 171 0" fill="none" stroke="#72ada7" strokeWidth="7" />
    <g fill="none" stroke={cream}>
      <path d="M12 0L157 252M86 0L189 230M0 189L195 42 269 0M0 135L190 27M0 105L132 16M30 252L219 99M123 248L263 188M320 0L268 252M374 0L308 252M420 26L303 154M420 161L178 38M420 187L185 78" strokeWidth="3" />
      <path d="M135 252Q79 159 110 101T334 44L420 132M227 252Q295 216 285 141T325 0M0 209L194 137 420 70" strokeWidth="8"/>
      <path d="M135 252Q79 159 110 101T334 44L420 132M227 252Q295 216 285 141T325 0M0 209L194 137 420 70" stroke="#c18e62" strokeWidth="2" strokeDasharray="6 4" />
    </g>
    <g fill={ink}>
      <path d="M283 233V201L294 197V209H308V188H322V225H332V162H342V222H354V193H372V214H387V235Z" />
      <path d="M326 164L322 149H352L348 164ZM335 149V103H339V149Z" />
      <path d="M333 104L337 86 341 104Z" fill={coral} />
      <path stroke={gold} strokeWidth="5" strokeDasharray="4 5" d="M315 193V226M363 198V226M337 171V226" />
    </g>
    {[[38,100],[76,126],[162,51],[198,75],[204,197],[234,215],[358,92],[390,129]].map(([x,y]) => <Grove key={x} x={x} y={y} autumn />)}
  </>;
}

function WesternCape() {
  return <>
    <path d="M91-8L90 14 65 39 85 51 91 73 77 101 67 112 71 126 94 124 101 150 85 158 98 175 109 152 134 146 144 162 159 161 174 178 199 177 222 210 249 193 270 186 289 171 320 174 329 154 353 162 378 147 421 146V-8Z" stroke={cream} strokeWidth="5" fill="#e8d8a6" />
    <path d="M80 117Q100 133 156 109T245 141Q288 158 371 134" fill="none" stroke="#ac8a49" strokeWidth="5" />
    <path d="M80 117Q100 133 156 109T245 141Q288 158 371 134M176 174Q200 154 245 141M80 117Q118 69 73 37" fill="none" stroke={cream} strokeWidth="2" strokeDasharray="6 4" />
    <path d="M138 12Q187 33 139 81T164 118L177 140Q213 114 264 110T359 85Q397 81 420 101" fill="none" stroke="#b7c48c" strokeWidth="31" />
    <Peaks x={134} y={65}/><Peaks x={243} y={103}/><Peaks x={315} y={75}/>
    <Grove x={385} y={31}/><Grove x={300} y={143}/><Grove x={393} y={119}/>
    <Boat x={45} y={194}/>
    <g transform="translate(286 217)" fill={ink}>
      <path d="M0 0q24-29 50-6l10-14 2 11 14-4-10 13Q24 17 0 0Z"/>
      <path d="M13-13q-1-15-14-11M13-13q2-20 17-18" stroke="#477e80" fill="none" strokeWidth="3" strokeLinecap="round" />
      <circle cx="11" cy="-1" r="2.3" fill={cream}/>
    </g>
  </>;
}

// Simplified Natural Earth 1:110m land polygons (public domain).
const land = "M131 233 135 235 130 236 123 232 128 234 130 231ZM142 229 143 230 141 231 139 230ZM292 227 290 227 290 225ZM379 212 382 212 382 216 380 217ZM411 212 411 217 406 222 403 221ZM413 205 413 207 413 205 415 208 417 207 413 214 413 207 410 202ZM404 182 403 183 400 179ZM405 173 404 174 404 172ZM404 171 403 172 403 170ZM268 169 269 171 267 174 265 187 262 188 260 183 262 178 261 174 266 170 267 166ZM377 169 379 171 379 176 388 189 388 196 384 207 380 209 373 208 370 204 371 203 369 203 370 200 368 203 366 199 362 197 347 203 343 202 344 196 341 189 343 189 342 182 343 183 345 180 351 178 355 170 357 169 360 171 362 166 364 166 363 165 369 167 367 171 372 175 374 174 375 164ZM398 162 397 163 396 160ZM354 163 353 164 356 160 358 160ZM347 160 348 161 345 161ZM395 160 396 161 394 159ZM336 158 338 157 344 160 332 158 333 156ZM386 156 382 156 387 154ZM361 152 362 153 358 152ZM388 154 387 155 385 151ZM366 149 367 152 371 150 378 153 385 164 378 159 375 162 370 160 371 157 368 154 364 154 363 152 365 151 361 149ZM355 145 353 147 349 147 350 149 353 148 351 150 353 156 352 154 351 155 350 151 350 156 348 156 349 146ZM359 145 359 148 358 144ZM333 156 329 154 321 138 330 146 331 150 333 151ZM347 144 348 146 345 149 345 153 343 154 338 152 336 146 345 136 348 138 346 142ZM357 134 355 138 353 134 352 136 351 135 356 133 355 131ZM304 137 302 134 303 131 305 135ZM354 131 353 133 353 129ZM347 132 346 134 349 129ZM351 128 353 129 351 130ZM356 128 355 131 354 127ZM351 126 350 127 350 125ZM351 117 351 124 354 125 354 127 349 123ZM121 118 120 119 119 117ZM126 115 131 117 127 119 124 118ZM338 117 337 118 336 116 339 115ZM30 116 29 117 29 115ZM118 111 124 115 120 115 121 114 119 114 119 112 118 113 115 111 111 112 113 110ZM351 111 350 112 349 110 351 107ZM250 90 248 92 247 91ZM228 86 228 88 224 87ZM221 81 220 85 219 81ZM374 88 371 92 362 93 363 94 361 97 360 94 372 86 373 81 375 83ZM377 76 379 76 379 78 372 80 375 74ZM136 73 138 73 135 72ZM67 69 66 70 61 66ZM145 66 145 68 148 68 148 72 141 71 143 66 146 64ZM56 61 57 60 58 64ZM377 66 378 69 376 68 375 73 375 60ZM202 63 198 64 201 59 203 60ZM33 56 31 55 33 54ZM207 53 205 55 208 55 206 57 210 60 212 65 203 67 206 65 204 62 207 61 204 59 203 54ZM115 47 113 48 113 46ZM111 42 117 45 109 45ZM193 41 194 43 189 45 184 45 185 44 182 43 184 43 182 42 183 41ZM122 40 120 39 123 38ZM7 40 13 41 10 42 10 44 2 42 3 41 1 43 1 37ZM3 34 1 33 4 33ZM105 36 107 36 109 39 111 35 116 36 116 40 110 41 103 46 100 51 103 56 105 55 111 59 115 59 114 60 118 65 119 63 117 60 121 58 119 47 124 47 129 49 130 53 132 54 135 50 139 56 138 57 145 61 145 64 140 67 133 67 128 72 135 68 135 73 139 74 140 72 141 74 134 77 133 76 135 75 129 77 129 80 125 81 124 82 127 82 124 82 122 87 121 84 122 90 115 98 117 101 117 107 115 106 114 100 111 100 110 98 107 98 107 100 101 99 97 102 96 111 98 116 101 118 105 116 105 113 109 113 107 122 111 121 114 123 113 130 115 133 121 133 122 130 127 127 127 132 127 129 129 129 128 128 134 131 138 130 143 137 149 138 152 144 151 147 158 149 158 151 164 152 169 155 170 158 165 168 163 182 154 188 154 192 148 202 145 203 142 201 144 206 143 208 138 209 137 213 134 213 135 215 136 214 132 220 134 223 130 227 131 231 128 233 123 231 122 225 124 222 122 222 126 215 125 214 124 216 129 179 121 169 116 157 116 149 121 141 119 133 115 135 112 131 110 131 111 129 109 126 104 125 101 121 97 122 90 118 87 114 88 112 77 96 83 110 80 108 74 94 70 92 66 85 65 70 68 72 68 69 62 66 62 63 60 63 59 59 54 54 41 50 34 52 35 49 30 55 19 60 28 53 22 53 17 49 19 46 24 45 23 43 17 44 15 42 19 40 22 41 17 37 28 33 46 35 50 37 62 34 64 36 69 35 76 37 78 39 84 39 85 37 92 39 96 39 97 37 99 38 98 39 101 36 98 35 100 32ZM78 30 77 31 82 30 85 32 84 30 86 30 93 36 78 37 74 35 80 34 71 33 72 31ZM89 30 88 31 86 29ZM121 30 117 31 116 29ZM110 30 115 29 117 31 116 32 122 31 130 34 132 36 130 37 138 40 136 43 131 41 135 47 130 45 133 48 126 46 127 45 125 44 119 44 124 42 126 39 120 35 106 34 107 33 105 31 107 29ZM94 29 97 29 96 30 98 32 95 33 91 31ZM102 31 99 32 99 29 105 29ZM70 33 67 34 64 32 66 29 65 28 76 29ZM101 27 99 28 98 26ZM378 26 371 28 369 27 370 25ZM96 24 96 27 91 26ZM84 25 87 25 87 27 73 27 75 25ZM277 34 272 34 270 32 277 26 287 24 290 25 278 28 274 31ZM100 24 104 24 106 26 117 26 117 28 106 28 97 24ZM75 23 74 25 67 25ZM334 24 339 24 342 26 337 28 338 29 357 29 362 34 363 32 372 33 371 31 373 30 383 31 387 34 392 33 397 36 408 37 408 35 414 35 419 37 419 43 416 44 418 47 411 48 408 51 400 51 398 54 398 59 392 65 390 58 392 54 394 54 401 47 396 50 395 48 392 49 387 53 375 53 367 59 369 61 372 60 374 63 369 75 365 79 361 79 358 83 360 91 357 92 357 88 356 86 355 87 354 83 350 85 352 82 351 81 346 85 349 88 350 86 352 87 348 91 351 95 351 102 348 108 344 111 337 115 336 112 333 115 337 128 332 133 332 131 326 126 325 132 330 139 331 145 327 142 326 136 325 134 324 135 325 129 323 120 321 122 319 121 319 115 316 111 312 112 303 122 303 130 300 134 297 128 294 113 292 114 287 106 281 107 277 106 276 104 273 105 267 98 266 101 268 106 270 106 270 109 276 105 275 107 279 110 279 113 274 120 260 127 260 121 250 102 251 100 249 103 247 99 251 110 253 111 253 117 255 118 260 129 264 130 269 128 269 132 263 144 255 154 257 173 250 179 251 186 248 188 246 196 241 201 231 202 227 189 227 182 224 176 226 164 224 155 220 149 221 141 220 139 217 140 215 137 201 140 196 136 190 126 190 112 203 90 207 91 212 88 222 87 222 93 228 95 228 97 232 99 233 95 235 94 237 96 247 98 250 97 252 88 244 89 240 84 248 80 258 81 258 79 253 75 255 71 249 76 249 73 246 72 242 79 244 81 241 83 239 81 238 83 236 82 238 86 236 89 232 82 233 80 224 74 226 79 231 82 229 83 229 86 228 83 220 76 218 78 214 78 208 88 200 88 199 78 208 78 209 73 205 69 212 67 215 62 220 61 219 57 221 55 223 57 221 58 223 61 230 59 233 60 235 59 235 55 238 56 237 52 244 51 235 50 234 47 239 43 238 41 231 47 230 49 232 51 226 58 222 52 218 54 216 52 216 48 229 37 232 35 237 35 238 33 243 33 246 34 246 36 257 38 258 40 256 41 248 40 253 45 252 43 256 44 256 42 262 40 260 37 264 38 263 40 272 37 280 38 280 35 289 38 290 37 287 33 290 32 290 30 294 31 294 41 297 39 295 36 297 30 297 33 299 33 298 32 300 31 305 32 303 29 311 29 311 27 318 25 322 26 327 25 328 23ZM82 23 78 23 83 22ZM239 22 234 23 237 21ZM94 22 88 22 88 20ZM332 22 325 22 327 20ZM231 19 235 21 232 21 230 24 222 20ZM240 18 242 19 233 20 230 18ZM326 21 320 21 316 18 321 17 326 19ZM109 20 107 22 102 22 102 20 98 19 103 17 108 18ZM131 14 138 15 121 20 123 21 117 23 120 24 117 25 106 25 108 22 111 23 108 22 111 21 109 19 115 18 106 18 104 16 114 14ZM179 13 186 15 173 15 196 17 187 19 189 19 187 21 189 24 185 24 188 28 185 28 186 29 183 30 184 32 181 31 185 34 180 33 181 34 179 35 184 35 164 42 160 47 160 51 154 50 150 45 147 39 151 35 146 35 150 34 145 32 147 31 144 27 139 25 129 25 127 24 133 23 125 22 134 20 131 19 138 17 137 16 158 16 156 15 165 13Z";

function World() {
  const stops: Point[] = [[277,179],[327,123],[344,159],[201,85]];
  return <>
    <path d="M0 51H420M0 99H420M0 147H420M0 195H420M70 0V252M140 0V252M210 0V252M280 0V252M350 0V252" stroke="#fffae6" strokeOpacity=".47" fill="none" />
    <path d={land} fill="#d3d590" stroke="#607448" strokeWidth="1" strokeLinejoin="round" />
    <path d="M53 134Q141 6 237 64T390 102" stroke={cream} strokeWidth="2" strokeDasharray="6 4" fill="none"/>
    <path transform="translate(63 117) rotate(-43)" fill={coral} stroke={cream} d="M23 0Q16-5 7-4L-4-23H-11L-6-4H-15L-21-11H-24L-22 0-24 11H-21L-15 4H-6L-11 23H-4L7 4Q16 5 23 0Z"/>
    {stops.map(([x,y],i) => {
      const [cx,cy] = plates[12].pins[i];
      return <g key={x} stroke={ink} strokeWidth="1.7">
        <path d={`M${x} ${y}L${cx} ${cy}`}/>
        <circle cx={x} cy={y} r="4" fill={gold} />
      </g>;
    })}
  </>;
}

const plates: Record<number, Plate> = {
  0: { name: "Cape Town", pins: [[226,54],[177,151],[257,158],[341,149]],
    areas: ["", "", "Wynberg / Newlands", "Kenwyn"], illustration: <CapeTown meet /> },
  4: { name: "Cape Town", pins: [[60,54],[51,180],[249,62],[178,147]], illustration: <CapeTown meet={false} /> },
  8: { name: "Joburg", pins: [[144,102],[60,138],[244,132],[254,41]], illustration: <Joburg /> },
  12: { name: "World tour", pins: [[300,211],[363,99],[377,197],[163,69]], illustration: <World /> },
  20: { name: "Western Cape", pins: [[359,128],[134,141],[70,58],[208,96]], illustration: <WesternCape /> },
};

export function MapChoices({ index, value, onChange }: {
  index: number;
  value: string;
  onChange: (value: string) => void;
}) {
  const id = useId();
  const { name, pins, areas, illustration } = plates[index];
  const options = questions[index].choices;
  const place = (i: number) => areas?.[i] ? options[i] + ", " + areas[i] : options[i];
  return (
    <div className="quiz-atlas" role="group" aria-label={name + " map answers"}>
      <div className="quiz-atlas-caption"><span>{name}</span><span>Tap a pin or a label</span></div>
      <div className="quiz-atlas-map">
        <svg viewBox="0 0 420 252" width="420" height="252" aria-hidden="true" focusable="false">
          <defs>
            <pattern id={id} patternUnits="userSpaceOnUse" width="70" height="36">
              <path d="M8 12q6 5 12 0t12 0M45 28q6 5 12 0" stroke={cream} strokeOpacity=".52" strokeWidth="2.1" strokeLinecap="round" fill="none"/>
            </pattern>
            <pattern id={id+"dots"} patternUnits="userSpaceOnUse" width="5" height="5">
              <circle cx="1" cy="2" r=".65" fill="#46502e" opacity=".19"/>
            </pattern>
          </defs>
          <rect width="420" height="252" fill="#87bdb6"/>
          <rect width="420" height="252" fill={`url(#${id})`}/>
          {illustration}
          <rect width="420" height="252" fill={`url(#${id}dots)`}/>
          <rect x="6" y="6" width="408" height="240" rx="5" fill="none" stroke={cream} strokeWidth="1.6"/>
          <g transform="translate(386 39)" stroke={ink} strokeWidth="1" fill={cream}>
            <circle r="15" fillOpacity=".76"/>
            <path d="M0-21L4-4 19 0 4 4 0 21-4 4-19 0-4-4Z"/>
            <path d="M0-21V0L4-4Z" fill={coral}/>
            <path d="M0 21V0L-4 4ZM-19 0H0L-4-4ZM19 0H0L4 4Z" fill={ink}/>
          </g>
        </svg>
        {pins.map(([x,y], i) => (
          <button type="button" key={options[i]} className="quiz-atlas-pin"
            style={{ left: x / 4.2 + "%", top: y / 2.52 + "%" }}
            aria-label={`Map pin ${"ABCD"[i]} · ${place(i)}`}
            aria-pressed={value === options[i]} onClick={() => onChange(options[i])}>
            <span>{"ABCD"[i]}</span>
          </button>
        ))}
      </div>
      <div className="quiz-atlas-grid">
        {options.map((option,i) => (
          <button key={option} type="button" className="pick-item quiz-atlas-choice"
            aria-label={place(i)} aria-pressed={value === option} onClick={() => onChange(option)}>
            <span aria-hidden="true">{value === option ? "✓" : "ABCD"[i]}</span>
            <span className="quiz-atlas-place">{option}{areas?.[i] && <small>{areas[i]}</small>}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
