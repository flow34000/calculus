import { ref } from 'vue'

/** Saisie au pavé intégré d'un nombre de `maxDigits` chiffres au plus : les derniers tapés. */
export function useTypedNumber(maxDigits = 2) {
  const typed = ref('')
  let submitted = false
  return {
    typed,
    type: (digit: number) => {
      typed.value = `${submitted ? '' : typed.value}${digit}`.slice(-maxDigits)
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
