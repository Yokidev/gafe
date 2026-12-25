import {Component} from 'react';
import {medirCartaPerdida} from '../animaciones/efectos.js';
import {recogerCartas} from '../animaciones/recogida.js';
import {olvidarEnfoque, representar} from '../animaciones/representar.js';

// Representa cada jugada con animaciones y sonido, y contiene los elementos que vuelan por la pantalla.
// React no toca su contenido. Es una clase porque hay que medir la mesa justo antes de que
// cambie, y getSnapshotBeforeUpdate no tiene equivalente en los hooks.
export class CapaEfectos extends Component {
  componentDidMount() {
    this.representarJugada(null);
  }

  getSnapshotBeforeUpdate(previas) {
    const {sucesos} = this.props;
    return sucesos === previas.sucesos ? null : medirCartaPerdida(sucesos.efecto);
  }

  componentDidUpdate(previas, _, cartaPerdida) {
    const {sucesos, cambiandoRonda} = this.props;
    if (sucesos !== previas.sucesos) this.representarJugada(cartaPerdida);
    if (cambiandoRonda && !previas.cambiandoRonda) recogerCartas();
  }

  componentWillUnmount() {
    olvidarEnfoque();
  }

  representarJugada(cartaPerdida) {
    const {conMesa, sucesos, baraja} = this.props;
    if (conMesa) representar(sucesos, cartaPerdida, baraja);
    else olvidarEnfoque();
  }

  render() {
    return <div id="efectos" aria-hidden="true"/>;
  }
}
