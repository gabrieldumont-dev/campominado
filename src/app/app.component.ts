import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule, 
    RouterOutlet,
    FormsModule
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  title = 'frontend';

  colors: any       = ["#adff8c", "#9af2fd", "#ff8989"]
  largura: number   = 15
  altura: number    = 10
  bg: any           = []
  changesBG: number = 0

  larguraCampo: number  = 8
  alturaCampo: number   = 8
  campoMinado: any      = []

  modalOpen: boolean  = true
  infosGame: any      = {}

  time: boolean = false

  win: boolean = false

  ngOnInit(){
    this.configuraBG()
    // this.criarCampoMinado()
  }

  tocar(nome: string) {
    const audio = new Audio(`assets/${nome}.mp3`);
    audio.volume = 0.6;
    audio.play();
  }

  configuraBG(){
    this.bg = []
    for (let i = 0; i < this.altura; i++){
      const row = []
      for (let j = 0; j < this.largura; j++) {
        row.push("transparent")
      }
      this.bg.push(row)
    }
  }

  pulseBG(color: number){
    let quant = 0.7
    if (color >= 0){
      quant = 1
    }
    for (let i = 0; i < this.bg.length; i++){
      for (let j = 0; j < this.bg[i].length; j++) {
        this.bg[i][j] = "transparent"
      }
    }
    for (let i = 0; i < (this.largura * this.largura) * quant; i++){
      let iColor = color
      if (color < 0){
        iColor = Math.floor(Math.random() * this.colors.length)
      }
      const y = Math.floor(Math.random() * this.altura)
      const x = Math.floor(Math.random() * this.largura)
      this.bg[y][x] = this.colors[iColor]
      // if (!(color == 0 || color == 2)){
      //   setTimeout(() => {
      //     if (this.changesBG == 0){
      //     // if (this.bg[y][x] != this.colors[2]){
      //         this.bg[y][x] = "transparent"
      //       }
      //     // }
      //   }, 300);
      // }
    }
    this.changesBG++
    if (!(color == 0 || color == 2)){
      setTimeout(() => {
        this.changesBG--
        if (this.changesBG == 0){
            for (let i = 0; i < this.bg.length; i++){
              for (let j = 0; j < this.bg[i].length; j++) {
                this.bg[i][j] = "transparent"
              }
            }
          }
      }, 300);
    }
  }

  onMouseEnterBox(box: any){
    box.style.backgroundColor = this.colors[Math.floor(Math.random() * this.colors.length)]
  }

  onMouseLeaveBox(box: any){
    setTimeout(() => {
          box.style.backgroundColor = "transparent"
      }, 700);
  }

  criarCampoMinado(){
    if (this.alturaCampo < 2 || this.alturaCampo > 14){
      return
    }
    if (this.larguraCampo < 2 || this.larguraCampo > 33){
      return
    }

    this.tocar("start")
    this.win = false
    this.changesBG = 0
    this.configuraBG()
    this.modalOpen = false

    this.campoMinado        = []
    const posiveisPosicoes  = []

    for (let i = 0; i < this.alturaCampo; i++){
        const row = []
        for (let j = 0; j < this.larguraCampo; j++){
            row.push({ visible: false, element: "", flag: false })
            posiveisPosicoes.push({ x: i, y: j })
        }
        this.campoMinado.push(row)
    }

    const numBombs = Math.round((this.larguraCampo * this.alturaCampo) / 8)

    this.infosGame = {
      flags: numBombs,
      time: {
        seconds: 0,
        minutes: 0
      }
    }

    this.time = true
    this.startTime()

    for (let i = 0; i < numBombs; i++) {
        const indexP = Math.floor(Math.random() * posiveisPosicoes.length)
        this.campoMinado[posiveisPosicoes[indexP].x][posiveisPosicoes[indexP].y].element = "x"
        posiveisPosicoes.splice(indexP, 1)
    }

    // console.table(this.campoMinado)

    for (let i = 0; i < this.campoMinado.length; i++){
        for (let j = 0; j < this.campoMinado[i].length; j++){
            if (this.campoMinado[i][j].element != "x"){
                const verificarLinha = (y: number, x: number) => {
                    let totalBombs = 0

                    // console.log(campoMinado[y][x])
                    if (this.campoMinado[y][x].element == "x"){
                        totalBombs += 1
                    }
                    if (x > 0){
                        if (this.campoMinado[y][x - 1].element == "x"){
                            totalBombs += 1
                        }
                        if (x + 1 < this.campoMinado[y].length){
                            if (this.campoMinado[y][x + 1].element == "x"){
                                totalBombs += 1
                            }
                        }
                    } else {
                        if (this.campoMinado[y][x + 1].element == "x"){
                            totalBombs += 1
                        }
                    }
                    return totalBombs;
                }

                let contBombas = 0

                contBombas += verificarLinha(i, j)
                if (i > 0){
                    contBombas += verificarLinha(i - 1, j)
                    if (i + 1 < this.campoMinado.length){
                        contBombas += verificarLinha(i + 1, j)
                    }
                } else {
                    contBombas += verificarLinha(i + 1, j)
                }

                if (contBombas > 0){
                    this.campoMinado[i][j].element = contBombas
                }
            }
        }
      }
  }

  onClickBox(y: number, x: number){
    const box = this.campoMinado[y][x]
    if (box.visible){
      return
    }
    if (box.flag == true){
      this.tocar("unflag")
      this.infosGame.flags++
      this.pulseBG(1)
      box.flag = false
      return
    }
    if (box.element == "x"){
      this.tocar("explosion")
      this.pulseBG(2)
      this.onEndGame()
      return
    }
    if (typeof box.element == 'number'){
      this.tocar("reveal")
      box.visible = true
      this.pulseBG(-1)
      this.verifyWin()
      return
    }
    if (box.element == ""){
      this.tocar("reveal")
      this.pulseBG(-1)
    }
    box.visible = true
    this.recursiveVerify(y, x)
    this.verifyWin()
  }

  recursiveVerify(y: number, x: number){
    for (let i = -1; i <= 1; i++){
      for (let j = -1; j <= 1; j++){
        if (this.campoMinado[y + i]){
          if (this.campoMinado[y + i][x + j]){
            const box = this.campoMinado[y + i][x + j]
            if (!box.visible){
              if ((i == -1 || i == 1) && (j == -1 || j == 1)){
                if (typeof box.element == "number"){
                  if (!box.flag){
                    box.visible = true
                  }
                }
              } else {
                if (box.element != "x"){
                  if (box.flag){
                    this.infosGame.flags++
                    box.flag = false
                  }
                  box.visible = true
                  if (box.element == ""){
                    this.recursiveVerify(y + i, x + j)
                  }
                }
              }
            }
          }
        }
      }
    }
  }

  onClickFlagBox(event: any, y: number, x :number){
    event.preventDefault()
    this.pulseBG(1)
    const box = this.campoMinado[y][x]
    if (box.visible){
      return
    }
    if (box.flag){
      this.tocar("unflag")
      this.infosGame.flags++
    } else {
      this.tocar("flag")
      this.infosGame.flags--
    }
    box.flag = !box.flag
  }

  async verifyWin(){
    for (let i = 0; i < this.campoMinado.length; i++) {
      for (let j = 0; j < this.campoMinado[i].length; j++){
        const box = this.campoMinado[i][j]
        if (box.element != 'x'){
          if (!box.visible){
            return
          }
        }
      }
    }
    this.win = true
    this.tocar("win")
    this.pulseBG(0)
    this.onEndGame()
  }

  onEndGame(){
    for (let i = 0; i < this.campoMinado.length; i++) {
      for (let j = 0; j < this.campoMinado[i].length; j++) {
        this.campoMinado[i][j].visible  = true
        this.campoMinado[i][j].flag     = false
      }
    }
    this.time = false
    setTimeout(() => {
      this.modalOpen = true
    }, 1000);
  }

  numFormated(n: number){
    return String(n).padStart(2, '0');
  }

  startTime(){
    setTimeout(() => {
      if (this.infosGame.time.seconds == 59){
        this.infosGame.time.seconds = 0
        this.infosGame.time.minutes++
      } else {
        this.infosGame.time.seconds++
      }
      if (this.time){
        this.startTime()
      }
    }, 1000);
  }

}