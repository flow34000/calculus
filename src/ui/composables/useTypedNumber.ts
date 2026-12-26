import { ref } from 'vue'

/** Saisie d'un nombre de deux chiffres au plus, au pavé intégré. */
export function useTypedNumber() {
  const typed = ref('')
  let submitted = false
  return {
    typed,
    type: (digit: number) => {
      typed.value = `${submitted ? '' : typed.value}${digit}`.slice(-2)
      submitted = false
    },
    erase: () => {
      typed.value = typed.value.slice(0, -1)
      submitted = false
    },
    /** La valeur reste affichée ; la frappe suivante la remplace. */
    submit: (send: (value: number) => void) => {
      if (!typed.value) return
      submitted = true
      send(Number(typed.value))
    },
  }
}
