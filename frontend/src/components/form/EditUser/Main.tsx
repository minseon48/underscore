"use client"

import { FieldValues } from "react-hook-form"
import styled from "styled-components"
import FormHoc, { FormHocMainProps } from "@/components/entry/FormHoc"
import { TypeEditUser } from "@/components/form/EditUser"
import Icon from "@/components/general/Icon"
import Label from "@/components/entry/Label"
import Input from "@/components/entry/input"
import Helper from "@/components/entry/Helper"

export interface EditUserMainProps<T extends FieldValues = TypeEditUser> extends FormHocMainProps<T> {
  //
}

const EditUserMain = FormHoc<TypeEditUser>((props: EditUserMainProps) => {
  const { formAction, formData, formPlaceholder, isLoading, handleValid, ...restProps } = props

  const { control, handleSubmit, formState } = formData

  return (
    <EditUserMainContainer id="edit-user" onSubmit={handleSubmit(handleValid)} noValidate {...restProps}>
      <FormHoc.Row>
        <FormHoc.Group>
          <Label asTag="label" htmlFor="nickname" isRequired={true}>
            닉네임
          </Label>
          <Input<TypeEditUser>
            control={control}
            name="nickname"
            rules={{
              required: {
                value: true,
                message: "닉네임을 입력해주세요",
              },
            }}
            type="text"
            placeholder={formPlaceholder?.nickname}
            prefixEl={<Icon name="User" aria-hidden={true} />}
          />
          <Helper variants="error">{formState?.errors?.nickname?.message
                                        ? String(formState.errors.nickname.message)
                                        : undefined}
          </Helper>
        </FormHoc.Group>
      </FormHoc.Row>
    </EditUserMainContainer>
  )
})

const EditUserMainContainer = styled.form`
  /*  */
`

export default EditUserMain
