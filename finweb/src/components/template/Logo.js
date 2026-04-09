import React from 'react'
import PropTypes from 'prop-types'
import classNames from 'classnames'
import { APP_NAME } from 'constants/app.constant'

const LOGO_SRC_PATH = '/img/logo/'

const Logo = ({
    type = 'full',
    mode = 'light',
    gutter = '',
    className = '',
    imgClass = '',
    style = {},
}) => {
    const imageSrc =
        type === 'streamline'
            ? `${LOGO_SRC_PATH}croppeddot.png`
            : `${LOGO_SRC_PATH}finwork-logo.png`

    const altText =
        type === 'streamline' ? `${APP_NAME} icon` : `${APP_NAME} logo`

    return (
        <div
            className={classNames(
                'logo flex items-center justify-center w-full h-full',
                gutter,
                className
            )}
            style={style}
        >
            <img
                src={imageSrc}
                alt={altText}
                className={classNames(
                    'transition-all duration-300 ease-in-out object-contain',
                    imgClass,
                    type === 'streamline'
                        ? 'w-8 h-8'
                        : 'max-w-[160px] w-full h-auto'
                )}
            />
        </div>
    )
}

Logo.propTypes = {
    type: PropTypes.oneOf(['full', 'streamline']),
    mode: PropTypes.oneOf(['light', 'dark']),
    gutter: PropTypes.string,
    className: PropTypes.string,
    imgClass: PropTypes.string,
    style: PropTypes.object,
}

export default Logo
