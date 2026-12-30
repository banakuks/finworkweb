import React from 'react'
import SignInForm from './SignInForm'
import logo from '../../../assets/logo/finwork-logo.png'

const SignIn = () => {
    return (
        <>
            <div className="mb-4">
                <img
                    src={logo}
                    alt="Fintrack logo"
                    className="mb-2 p-0 mx-auto w-1/2"
                />

                <p className="text-center">
                    Ju lutem shënoni të dhënat tuaja që të vazhdoni!
                </p>
            </div>
            <SignInForm disableSubmit={false} />
        </>
    )
}

export default SignIn
