import React, {useEffect, useState} from "react";
import styles from './CallbackForm.module.scss';
import {setIsActivePopup} from "../../../../store/main-slice";
import {useAppDispatch} from "../../../../hooks/redux";
import GlobalPopup from "../../../Common/GlobalPopup/GlobalPopup";
import PopupCheckboxes from "../../../Common/PopupCheckboxes/PopupCheckboxes";
import InputMask from "react-input-mask";
import { PHONE_MASK, fixPhonePrefix } from "../../../../utils/phoneMask";
import { getReason, setCallOrder } from "../../../../api/generalApi";
import i18n, { t } from '../../../../i18n';

// Reasons in the instrumental case, as they read after "у зв'язку з"; an unknown reason is shown as it is, in lower case
const REASONS_INSTRUMENTAL = {
    'Нове замовлення': 'новим замовленням',
    'Статус замовлення': 'статусом замовлення',
    'Оплата': 'оплатою',
    'Доставка': 'доставкою',
    'Обмін або повернення': 'обміном або поверненням',
    'Інше': 'іншим',
};

// "з" becomes "зі" before з, с, ш, щ followed by a consonant ("зі статусом")
const reasonCaption = (reasons) => {
    // Demo build: English – "Regarding new order, payment" (reason names come translated from the mock)
    if (i18n.language === 'en') {
        return `${t('Звернення у зв\'язку з')} ${reasons.map((item) => item.title.toLowerCase()).join(', ')}`;
    }
    const text = reasons.map((item) => REASONS_INSTRUMENTAL[item.title] ?? item.title.toLowerCase()).join(', ');
    const preposition = /^[зсшщ][^аеєиіїоуюяь]/i.test(text) ? 'зі' : 'з';
    return `Звернення у зв'язку ${preposition} ${text}`;
};

const initialCallbackData = {
    name: '',
    phone: '',
    reason: []
}

const CallbackForm = () => {
    const dispatch = useAppDispatch();
    const [chooseList, setChooseList] = useState(null)
    const [callbackData, setCallbackData] = useState(initialCallbackData);
    const validPhone = callbackData.phone.replace(/[ _()-]/g, '');
    const [isLoading, setIsLoading] = useState(false);
    const [optionsPopup, setOptionsPopup] = useState(false);

    useEffect(() => {
        if (chooseList === null) {
            getReason().then((result) => {
                if (result && result.length > 0) {
                    const newArray = result.map((item) => {
                        return {title: item.name, value: item.id}
                    })
                    setChooseList(newArray);
                }
            });
        }
    }, [])

    const onSubmit = () => {
        const { name, reason } = callbackData;
        if (name.length > 2 && validPhone.length > 7 && reason.length > 0) {
            const arrayForSend = reason.map((item) => item.value);
            setIsLoading(true);
            setCallOrder(name, validPhone, arrayForSend).then((res) => {
                setCallbackData(initialCallbackData);
            }).finally(() => {
                setIsLoading(false);
            })
        }
    }

    const handleOpenOptionsPopup = () => {
        setOptionsPopup(true);
        dispatch(setIsActivePopup(true));
    }

    return (
        <div className={styles.CallbackForm}>
            <input
                type="text"
                placeholder={t('Ім’я')}
                value={callbackData.name}
                onChange={(e) => {
                    const { value } = e.target;
                    if (/[^a-zа-яґєії+\-' ]+/ig.test(value) && value !== '') {
                        return;
                    }
                    setCallbackData(prevData => ({ ...prevData, name: value }));
                }}
            />
            <InputMask
                mask={PHONE_MASK}
                beforeMaskedValueChange={fixPhonePrefix}
                value={callbackData.phone}
                onChange={(e) => setCallbackData(prevData => ({ ...prevData, phone: e.target.value }))}
            >
                {(inputProps) => (
                    <input
                        {...inputProps}
                        placeholder={t('Номер телефону')}
                        className={"baseInput"}
                        aria-label={"phone"}
                        id="phone"
                        name="phone"
                    />
                )}
            </InputMask>
            <button className={styles.buttonField} onClick={handleOpenOptionsPopup}
                    type='button'>
                <span>
                    {callbackData.reason.length
                        ? reasonCaption(callbackData.reason)
                        : t('Звернення у зв\'язку з')}
                </span>
            </button>
            <button onClick={() => onSubmit()} type='submit' className={styles.action}
                    disabled={!callbackData.name.length || validPhone.length !== 13 || !callbackData.phone.length || isLoading}>
                <span>{t('Замовити дзвінок')}</span>
            </button>
            {optionsPopup && (
                <GlobalPopup title={t('Причина звернення')} onClose={() => setOptionsPopup(false)} centeredPopup>
                    {chooseList && chooseList.length > 0 && (
                        <PopupCheckboxes
                            values={callbackData.reason}
                            setValues={(value) => setCallbackData(prevData => ({ ...prevData, reason: value }))}
                            chooseList={chooseList}
                        />
                    )}
                </GlobalPopup>
            )}
        </div>
    )
}

export default CallbackForm;