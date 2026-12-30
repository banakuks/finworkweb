import { useSelector, useDispatch } from 'react-redux'
import { setUser } from 'store/auth/userSlice'
import { onSignInSuccess, onSignOutSuccess } from 'store/auth/sessionSlice'
import appConfig from 'configs/app.config'
import { REDIRECT_URL_KEY } from 'constants/app.constant'
import { useNavigate } from 'react-router-dom'
import useQuery from './useQuery'
import axios from 'axios'
import { jwtDecode } from 'jwt-decode'

function useAuth() {
    const dispatch = useDispatch()
    const apiurl = process.env.REACT_APP_API_URL
    const hybridKey = process.env.REACT_APP_HYBRID_KEY

    const navigate = useNavigate()
    const query = useQuery()
    const { token, signedIn } = useSelector((state) => state.auth.session)
    const isFintrackDomain = () =>
        window.location.hostname === 'fintrack.banaku.com'

    const signIn = async (values) => {
        try {
            const query = new URLSearchParams(window.location.search)
            const redirectUrl = query.get('redirectUrl')
            const orgKeyFromUrl = query.get('orgKey')
            const coreUserID = query.get('coreUserID')

            const loginUrl = isFintrackDomain()
                ? `${apiurl}/core/Auth/login-hybrid`
                : `${apiurl}/core/Auth/login`

            let payload = isFintrackDomain()
                ? {
                      coreUserID: Number(coreUserID),
                      targetOrganisationKey: orgKeyFromUrl,
                      secret: hybridKey,
                  }
                : {
                      username: values.username,
                      password: values.password,
                  }

            const resp = await axios.post(loginUrl, payload)

            if (!resp.data) return

            const { authToken, localUser } = resp.data
            const decodedToken = jwtDecode(authToken)

            dispatch(onSignInSuccess(authToken))

            dispatch(
                setUser({
                    ...localUser,
                    authority: decodedToken?.CoreRoleName,
                })
            )

            // navigate(redirectUrl || appConfig.authenticatedEntryPath);
            navigate(appConfig.authenticatedEntryPath)
            return { status: 'success', message: '' }
        } catch (errors) {
            console.log('error', errors)
            return {
                status: 'failed',
                message: errors?.response?.data?.message || errors.toString(),
            }
        }
    }

    const signUp = async (values) => {
        try {
            const resp = await axios.post(`${apiurl}/AuthLocalUser/signup`, {
                businessID: values.businessID,
                username: values.username,
                firstName: values.firstName,
                lastName: values.lastName,
                email: values.email,
                password: values.password,
                fcmAppToken: values.fcmAppToken,
                fcmWebToken: values.fcmWebToken,
            })

            if (resp.data) {
                const { token, user } = resp.data
                dispatch(onSignInSuccess(token))
                dispatch(
                    setUser(
                        user || {
                            avatar: '',
                            email: 'Anonymous',
                            authority: ['USER'],
                        }
                    )
                )

                const redirectUrl = query.get(REDIRECT_URL_KEY)
                navigate(
                    redirectUrl ? redirectUrl : appConfig.authenticatedEntryPath
                )

                return { status: 'success', message: '' }
            }
        } catch (errors) {
            return {
                status: 'failed',
                message: errors?.response?.data?.message || errors.toString(),
            }
        }
    }

    const googleSignUp = async (
        organisationId = 0,
        googleToken,
        isJoingin = true,
        fcmAppToken = '',
        fcmWebToken = ''
    ) => {
        try {
            const resp = await axios.post(
                `${apiurl}/Auths/google-signup`,
                {
                    organisationId,
                    isJoingin,
                    googleToken: googleToken,
                    fcmAppToken,
                    fcmWebToken,
                },
                {
                    headers: {
                        Authorization: `Bearer ${googleToken}`,
                    },
                }
            )

            if (resp.data) {
                const { token, user } = resp.data
                dispatch(onSignInSuccess(token))
                dispatch(
                    setUser(
                        user || {
                            avatar: '',
                            email: 'Anonymous',
                            authority: ['USER'],
                        }
                    )
                )

                navigate(appConfig.authenticatedEntryPath)
                return { status: 'success', message: '' }
            }
        } catch (errors) {
            console.error('Error response:', errors.response)
            return {
                status: 'failed',
                message: errors?.response?.data?.message || errors.toString(),
            }
        }
    }

    const googleSignIn = async (googleToken) => {
        try {
            const resp = await axios.post(`${apiurl}/Auths/google-signin`, {
                googleToken,
            })

            if (resp.data) {
                const { token, user } = resp.data
                dispatch(onSignInSuccess(token))
                dispatch(
                    setUser(
                        user || {
                            avatar: '',
                            email: 'Anonymous',
                            authority: ['USER'],
                        }
                    )
                )

                navigate(appConfig.authenticatedEntryPath)
                return { status: 'success', message: '' }
            }
        } catch (errors) {
            return {
                status: 'failed',
                message: errors?.response?.data?.message || errors.toString(),
            }
        }
    }

    const handleSignOut = async () => {
        dispatch(onSignOutSuccess())
        // persistor.pause();
        // await persistor.flush();
        // await persistor.purge();

        localStorage.removeItem('admin')
        localStorage.removeItem('selectedOrganisation')
        localStorage.removeItem('license')

        navigate(appConfig.unAuthenticatedEntryPath)
    }

    return {
        authenticated: token && signedIn,
        signIn,
        signUp,
        googleSignIn,
        googleSignUp,
        signOut: handleSignOut,
    }
}

export default useAuth
