/**********************************
 * @Author: Ronnie Zhang
 * @LastEditor: Ronnie Zhang
 * @LastEditTime: 2023/12/05 21:22:43
 * @Email: zclzone@outlook.com
 * Copyright © 2023 Ronnie Zhang(大脸怪) | https://isme.top
 **********************************/

export function useForm(initFormData = {}) {
  const formRef = ref(null)
  const formModel = ref({ ...initFormData })
  const rules = {
    required: {
      required: true,
      message: '此為必填項',
      trigger: ['blur', 'change'],
    },
  }
  const validation = () => {
    return formRef.value?.validate() // Naive UI validate function
  }
  return [formRef, formModel, validation, rules]
}