import React, { useEffect, useState } from "react";
import styles from './DeliveryNP.module.scss';
import { useFormik } from "formik";
import { useNavigate } from "react-router";
import './delivery.scss'
import NovaPoshtaCities from "./NovaPoshtaCities/NovaPoshtaCities";
import NovaPoshtaDepartments from "./NovaPoshtaDepartments/NovaPoshtaDepartments";
import NovaPoshtaWeight from "./NovaPoshtaWeight/NovaPoshtaWeight";
import DeliveryIPay from "./DeliveryIPay/DeliveryIPay";
import copyIcon from "../../../assets/icons/copy.svg";
import { CopyToClipboard } from "react-copy-to-clipboard";
import Parser from "../../Common/Parser/Parser";
import InputMask from "react-input-mask";
import { PHONE_MASK, fixPhonePrefix } from "../../../utils/phoneMask";
import { getAccessToken } from "../../../utils/authTokens";
import { setDeliverNP, setDeliverNPTTN, updateDeliveryNPTTN } from "../../../api/novaPoshtaApi";
import DateTimeField from "../../Common/DateTimeField/DateTimeField";
import { BackwardDelivery } from "./BackwardDelivery/BackwardDelivery";
import { PaymentMethod } from "./PaymentMethod/PaymentMethod";
import ArrBack from "../../Common/ArrBack/ArrBack";
import { useIsDesktop } from "../../../hooks/useIsDesktop";
import { DELIVERY_PARSER_HINT } from "../../Common/Parser/parserHints";
import { getServerErrorMessage } from "../../../utils/getServerErrorMessage";
import InfoHint from "../../Common/ProductItem/InfoHint/InfoHint";
import { getOrderInfo, getSuborders } from "../../../api/ordersApi";
import { t } from '../../../i18n';
import PageGuide from '../../Common/PageGuide/PageGuide';



// fields a waybill needs (same as isAllRequiredValuesFilled below)
const REQUIRED_NP_FIELDS = ['first_name', 'middle_name', 'last_name', 'phone', 'city', 'address', 'specified_weight', 'estimate_order_price'];

const DeliveryNP = ({ deliveryOrder, lastOrderId }) => {
    const isDesktop = useIsDesktop();
    const [cityValue, setCityValue] = useState(deliveryOrder?.receiver?.delivery_receiver?.city || '');
    const [saveData, setSaveData] = useState('');
    const [requiredNPValues, setRequiredNPValues] = useState(null);
    const [oldRequiredNPValues, setOldRequiredNPValues] = useState(null);
    // Demo: 'created' / 'updated' after a successful waybill request – shown until a field changes again
    const [ttnResult, setTtnResult] = useState(null);
    // Demo build (at the user's request): a delivered order's delivery is final – the form is locked, the TTN can still be copied
    const [orderStatus, setOrderStatus] = useState(null);
    const isDelivered = orderStatus === 'DELIVERED';
    const [errors, setErrors] = useState({});
    const [serverError, setServerError] = useState('');
    const isAllRequiredValuesFilled = requiredNPValues?.first_name &&  requiredNPValues?.middle_name && requiredNPValues?.last_name && requiredNPValues?.phone && requiredNPValues?.city && requiredNPValues?.address && requiredNPValues?.specified_weight && requiredNPValues?.estimate_order_price;
    const caption = t('Для створення ТТН необхідно заповнити всі обов\'язкові поля (з зірочкою)');
    const captionRefresh = t('Для оновлення ТТН необхідно заповнити всі обов\'язкові поля');
    const captionRefresh2 = t('Якщо бажаєте оновити ТТН, внесіть зміни хоча б в одному з полів');
    const captionSaved = t('Зміни збережено. Щоб вони потрапили в ТТН, натисніть "Оновити ТТН"');
    const captionSum = t('Сума оголошеної вартості повинна бути більше 0. Додайте, будь ласка, товари');
    const navigate = useNavigate();

    const applyServerError = (response) => {
        const message = getServerErrorMessage(response);
        setServerError(message || '');
    };

    const [estimatePriceHintText, setEstimatePriceHintText] = useState('');

    const getNumberValue = (value) => {
        const number = Number(value);
        return Number.isFinite(number) ? number : 0;
    };

    const formatPrice = (value) => {
        return `${getNumberValue(value)} ${t('грн')}`;
    };

    const getEstimatePriceHintText = (generalOrderAmount, suborderAmount, hasSuborder) => {
        if (hasSuborder) {
            return t('Оголошена вартість складається із суми основного замовлення ({{general}}) та суми підзамовлення ({{suborder}}).', {general: formatPrice(generalOrderAmount), suborder: formatPrice(suborderAmount)});
        }

        return t('Оголошена вартість складається із суми основного замовлення ({{general}}).', {general: formatPrice(generalOrderAmount)});
    };

    const getRequiredNPValues = (updatedDeliveryOrder) => {
        if (!updatedDeliveryOrder) return null;
        console.log(updatedDeliveryOrder);
        console.log('getRequiredNPValues estimate_order_price raw', updatedDeliveryOrder?.delivery?.estimate_order_price);
        return {
            id: updatedDeliveryOrder?.id,
            first_name: updatedDeliveryOrder?.receiver?.delivery_receiver?.first_name || '',
            last_name: updatedDeliveryOrder?.receiver?.delivery_receiver?.last_name || '',
            middle_name: updatedDeliveryOrder?.receiver?.delivery_receiver?.middle_name || '',
            phone: updatedDeliveryOrder?.receiver?.delivery_receiver?.phone || '',
            city: updatedDeliveryOrder?.receiver?.delivery_receiver?.city || '',
            city_ref: updatedDeliveryOrder?.receiver?.city_identifier || '',
            address: updatedDeliveryOrder?.receiver?.address || '',
            address_ref: updatedDeliveryOrder?.receiver?.address_identifier || '',
            max_weight_allowed: updatedDeliveryOrder?.receiver?.max_weight_allowed || '',
            warehouse_number: updatedDeliveryOrder?.receiver?.department_number || '',
            specified_weight: updatedDeliveryOrder?.specified_weight || '',
            payer: updatedDeliveryOrder?.delivery?.payer || '',
            estimate_order_price: updatedDeliveryOrder?.delivery?.estimate_order_price ?? '',
            ...(updatedDeliveryOrder?.with_backward_delivery && { backward_amount: updatedDeliveryOrder?.backward_amount || '' })
        }
    }

    useEffect(() => {
        if (deliveryOrder) {
            console.log('INIT estimate_order_price', deliveryOrder?.delivery?.estimate_order_price);
            const requiredNPValues = getRequiredNPValues(deliveryOrder);
            console.log(requiredNPValues);
            console.log('INIT mapped estimate_order_price', requiredNPValues?.estimate_order_price);
            setRequiredNPValues(requiredNPValues);
            // compare with what the waybill was made with (mock `waybill_data`), so unsent changes survive a reload
            setOldRequiredNPValues(deliveryOrder.waybill_data ? getRequiredNPValues(deliveryOrder.waybill_data) : requiredNPValues);
        }
    }, [deliveryOrder])

    useEffect(() => {
        if (!lastOrderId) return;

        const accessToken = getAccessToken();

        Promise.all([
            getOrderInfo(accessToken, lastOrderId),
            getSuborders(accessToken, { general_order: lastOrderId }),
        ])
            .then(([orderResponse, subordersResponse]) => {
                setOrderStatus(orderResponse?.status ?? null);
                const generalOrderAmount = getNumberValue(orderResponse?.payment?.final_amount);

                const suborder = Array.isArray(subordersResponse)
                    ? subordersResponse[0]
                    : null;

                const hasSuborder = !!suborder?.id;
                const suborderAmount = getNumberValue(suborder?.payment?.final_amount);

                setEstimatePriceHintText(
                    getEstimatePriceHintText(generalOrderAmount, suborderAmount, hasSuborder)
                );
            })
            .catch((error) => {
                console.log(error);
                setEstimatePriceHintText('');
            });
    }, [lastOrderId]);

    const auditDates = (value, fieldName = null) => {
        if (saveData !== value) {
            const accessToken = getAccessToken();
            setServerError('');

            if (fieldName) {
                const processedValue = fieldName === 'phone'
                    ? value.replace(/[ ()_-]/g, '')
                    : ['first_name', 'last_name', 'middle_name'].includes(fieldName)
                        ? value.charAt(0).toUpperCase() + value.slice(1).toLowerCase()
                        : value;

                setDeliverNP(accessToken, lastOrderId, { [fieldName]: processedValue }).then((res) => {
                    if (res?.errors) {
                        setErrors(prevErrors => ({ ...prevErrors, ...res.errors }));
                        applyServerError(res);
                    } else if (res?._serverError || res?.detail || res?.message || res?.error) {
                        applyServerError(res);
                    } else {
                        setRequiredNPValues(getRequiredNPValues(res));
                        setErrors(prevErrors => {
                            const { [fieldName]: _, ...restErrors } = prevErrors;
                            return restErrors;
                        });
                        applyServerError(null);
                    }
                }).catch((e) => {
                    console.log(e);
                    setServerError(t('Не вдалося зберегти дані доставки'));
                });
            } else {
                setDeliverNP(accessToken, lastOrderId, value).then((res) => {
                    if (res.errors) {
                        setErrors(prevErrors => ({ ...prevErrors, ...res.errors }));
                        applyServerError(res);
                    } else if (res?._serverError || res?.detail || res?.message || res?.error) {
                        applyServerError(res);
                    } else {
                        const prevAddressRef = requiredNPValues?.address_ref;
                        const currentSpecifiedWeight = requiredNPValues?.specified_weight || '';
                        const updatedRequiredNPValues = getRequiredNPValues(res);

                        setRequiredNPValues({
                            ...updatedRequiredNPValues,
                            specified_weight: currentSpecifiedWeight || updatedRequiredNPValues?.specified_weight,
                        });

                        setErrors(prevErrors => {
                            const restErrors = { ...prevErrors };
                            Object.keys(value).forEach(key => {
                                if (key in restErrors) {
                                    delete restErrors[key];
                                }
                            });
                            return restErrors;
                        });

                        applyServerError(null);

                        if (
                            currentSpecifiedWeight &&
                            updatedRequiredNPValues?.address_ref &&
                            updatedRequiredNPValues.address_ref !== prevAddressRef
                        ) {
                            setDeliverNP(accessToken, lastOrderId, { specified_weight: currentSpecifiedWeight }).then((weightRes) => {
                                if (weightRes?.errors) {
                                    setErrors(prevErrors => ({ ...prevErrors, ...weightRes.errors }));
                                    applyServerError(weightRes);
                                } else if (weightRes?._serverError || weightRes?.detail || weightRes?.message || weightRes?.error) {
                                    applyServerError(weightRes);
                                } else {
                                    setRequiredNPValues(getRequiredNPValues(weightRes));
                                    setErrors(prevErrors => {
                                        const { specified_weight, ...restErrors } = prevErrors;
                                        return restErrors;
                                    });
                                    applyServerError(null);
                                }
                            }).catch((e) => {
                                console.log(e);
                                setServerError(t('Не вдалося зберегти вагу доставки'));
                            });
                        }
                    }
                }).catch((e) => {
                    console.log(e);
                    setServerError(t('Не вдалося зберегти дані доставки'));
                });
            }
        }
    }
    const formValues = {
        first_name: deliveryOrder?.receiver?.delivery_receiver?.first_name || '',
        last_name: deliveryOrder?.receiver?.delivery_receiver?.last_name || '',
        middle_name: deliveryOrder?.receiver?.delivery_receiver?.middle_name || '',
        phone: deliveryOrder?.receiver?.delivery_receiver?.phone || '',
        declared_order_price: deliveryOrder?.delivery?.estimate_order_price ?? '',
        declared_delivery_price: deliveryOrder?.delivery?.estimate_delivery_price || '',
        ttn: deliveryOrder?.delivery?.ttn || '',
        comment: deliveryOrder?.delivery?.comment || '',
        delivery_date: deliveryOrder?.delivery_date || '',
        with_backward_delivery: deliveryOrder?.with_backward_delivery || false,
        backward_amount: deliveryOrder?.backward_amount || '',
        payment_method: deliveryOrder?.delivery?.payment_method || '',
        postpaid_amount: deliveryOrder?.postpaid_amount || ''
    }

    const { isSubmitting, setSubmitting, handleSubmit, handleChange, values, setValues, setFieldValue } = useFormik({
        initialValues: formValues,

        onSubmit: (e) => {
            getTTN();
        },
    });

    const handleSetValues = (newValues) => {
        const { city, ...newFormValues } = newValues;
        setValues(prevValues => ({
            ...prevValues,
            ...newFormValues
        }));
        setCityValue(prevCity => city !== undefined ? city : prevCity);
    }

    const handleValidChange = (key, value) => {
        if (/[^a-zа-яґєії+\-' ]+/ig.test(value) && value !== '') {
            return;
        }
        setFieldValue(key, value);
    }

    const validateRequiredNPValues = () => {
        const newErrors = {};

        // Demo fix: only the required fields (as isAllRequiredValuesFilled) – the compared set also holds
        // max_weight_allowed, empty for a branch with no per-parcel limit, which silently blocked the waybill
        for (const [key, value] of Object.entries(requiredNPValues).filter(([key]) => REQUIRED_NP_FIELDS.includes(key))) {
            if (!value) {
                newErrors[key] = 'This field may not be blank.';
            }
        }

        if (Object.keys(errors).length > 0 || Object.keys(newErrors).length > 0) {
            setErrors((prevErrors) => ({ ...prevErrors, ...newErrors }));
            return false;
        }

        return true;
    }

    const getTTN = async () => {
        if (!deliveryOrder) return;
        const isValid = validateRequiredNPValues();

        if (!isValid) {
            setSubmitting(false);
            return;
        }

        const accessToken = getAccessToken();
        setServerError('');

        if (values.ttn) {
            try {
                const data = await updateDeliveryNPTTN(accessToken, requiredNPValues.id);

                if (data?.id && data?.delivery?.ttn) {
                    const newValues = {
                        ttn: data.delivery.ttn,
                        declared_delivery_price: data.delivery.estimate_delivery_price,
                        delivery_date: data.delivery_date
                    };

                    setValues((prevValues) => ({
                        ...prevValues,
                        ...newValues
                    }));

                    setRequiredNPValues((prevValues) => ({
                        ...prevValues,
                        estimate_order_price: data.delivery.estimate_order_price
                    }));

                    setOldRequiredNPValues({
                        ...requiredNPValues,
                        estimate_order_price: data.delivery.estimate_order_price
                    });
                    setTtnResult('updated');

                    applyServerError(null);
                } else {
                    applyServerError(data);
                }

                setSubmitting(false);
            } catch (error) {
                console.log(error);
                setServerError(t('Не вдалося оновити ТТН'));
                setSubmitting(false);
            }
        } else {
            setDeliverNPTTN(accessToken, requiredNPValues.id)
                .then((response) => {
                    if (response?.id && response?.delivery?.ttn) {
                        const newValues = {
                            ttn: response.delivery.ttn,
                            declared_delivery_price: response.delivery.estimate_delivery_price,
                            delivery_date: response.delivery_date
                        };

                        setValues((prevValues) => ({
                            ...prevValues,
                            ...newValues
                        }));

                        setRequiredNPValues((prevValues) => ({
                            ...prevValues,
                            estimate_order_price: response.delivery.estimate_order_price
                        }));

                        setOldRequiredNPValues({
                            ...requiredNPValues,
                            estimate_order_price: response.delivery.estimate_order_price
                        });
                        setTtnResult('created');

                        applyServerError(null);
                    } else {
                        applyServerError(response);
                    }
                })
                .catch((error) => {
                    console.log(error);
                    setServerError(t('Не вдалося створити ТТН'));
                })
                .finally(() => {
                    setSubmitting(false);
                });
        }
    };

    // the "ТТН створено / оновлено" note belongs to that request: a later field change ends it
    useEffect(() => {
        if (ttnResult && requiredNPValues && oldRequiredNPValues && !areObjectsEqual(requiredNPValues, oldRequiredNPValues)) {
            setTtnResult(null);
        }
    }, [ttnResult, requiredNPValues, oldRequiredNPValues]);

    function areObjectsEqual(obj1, obj2) {
        const obj1Keys = Object.keys(obj1);
        const obj2Keys = Object.keys(obj2);

        if (obj1Keys.length !== obj2Keys.length) {
            return false;
        }

        return obj1Keys.every((key) => obj1[key] === obj2[key]);
    }

    const handlePostpaidAmountChange = (e) => {
        const inputValue = e.target.value;

        if (parseFloat(inputValue) > (parseFloat(formValues.postpaid_amount))) {
            setErrors((prevErrors) => ({
                ...prevErrors,
                postpaid_amount: true,
            }));
        } else {
            setErrors((prevErrors) => {
                const { postpaid_amount, ...restErrors } = prevErrors;
                return restErrors;
            });
            setFieldValue("postpaid_amount", inputValue);
        }
    }

    const nextPage = () => {
        if (lastOrderId) {
            navigate(`/order_status/${lastOrderId}`);
        }
    }

    return (
        <div className={`${styles.deliveryNP} deliveryNP`}>
            {/* demo build: on phones "Назад" at the top; desktop shows it via the wrapper's column-reverse (below) */}
            {!isDesktop && <ArrBack/>}
            <div className={styles.deliveryNPWrap}>
                <form onSubmit={handleSubmit}>
                    <div className={styles.deliveryNP__content}>
                        <PageGuide page="delivery"/>
                        {isDelivered && <p className={`${styles.caption} infoNote`}>{t('Замовлення доставлено і не підлягає редагуванню')}</p>}
                        <fieldset className={styles.lockGroup} disabled={isDelivered}>
                        <div className={styles.deliveryNP__row}>
                            <div className={styles.inputWrap}>
                                <label className={styles.formLabel} htmlFor="first_name"><span>{t('Ім\'я')}</span>&nbsp;<span className={styles.desktop_visible}>{t('Отримувача')}</span><span className={styles.requiredMark}>&nbsp;*</span></label>
                                <div className="baseInputContainer">
                                    <span className="coloredLabel colored--first_name"></span>
                                    <input
                                        placeholder={t('Ім`я')}
                                        className={`baseInput ${errors.first_name ? 'baseInputError' : ''}`}
                                        id="first_name"
                                        name="first_name"
                                        type="text"
                                        onChange={(e) => handleValidChange(e.target.name, e.target.value)}
                                        value={values.first_name}
                                        onFocus={(e) => setSaveData(e.target.value)}
                                        onBlur={(e) => auditDates(e.target.value, 'first_name')}
                                    />
                                </div>
                            </div>
                            <div className={styles.inputWrap}>
                                <label htmlFor="last_name" className={styles.formLabel}><span>{t('Прізвище')}</span>&nbsp;<span className={styles.desktop_visible}>{t('Отримувача')}</span><span className={styles.requiredMark}>&nbsp;*</span></label>
                                <div className="baseInputContainer">
                                    <span className="coloredLabel colored--last_name"></span>
                                    <input
                                        placeholder={t('Прізвище')}
                                        className={`baseInput ${errors.last_name ? 'baseInputError' : ''}`}
                                        id="last_name"
                                        name="last_name"
                                        type="text"
                                        onChange={(e) => handleValidChange(e.target.name, e.target.value)}
                                        value={values.last_name}
                                        onFocus={(e) => setSaveData(e.target.value)}
                                        onBlur={(e) => auditDates(e.target.value, 'last_name')}
                                    />
                                </div>
                            </div>
                        </div>
                        <div className={styles.inputWrap}>
                            <label htmlFor="middle_name" className={styles.formLabel}><span>{t('По батькові')}</span>&nbsp;<span className={styles.desktop_visible}>{t('Отримувача')}</span><span className={styles.requiredMark}>&nbsp;*</span></label>
                            <div className="baseInputContainer">
                                <span className="coloredLabel colored--middle_name"></span>
                                <input
                                    placeholder={t('По батькові')}
                                    className={`baseInput ${errors.middle_name ? 'baseInputError' : ''}`}
                                    id="middle_name"
                                    name="middle_name"
                                    type="text"
                                    onChange={(e) => handleValidChange(e.target.name, e.target.value)}
                                    value={values.middle_name}
                                    onFocus={(e) => setSaveData(e.target.value)}
                                    onBlur={(e) => auditDates(e.target.value, 'middle_name')}
                                />
                            </div>
                        </div>
                        <div className={styles.inputWrap}>
                            <label htmlFor="phone" className={styles.formLabel}>{t('Телефон')}<span className={styles.requiredMark}>&nbsp;*</span></label>
                            <div className="baseInputContainer">
                                <span className="coloredLabel colored--phone"></span>
                                <InputMask
                                    mask={PHONE_MASK}
                                    beforeMaskedValueChange={fixPhonePrefix}
                                    value={values.phone}
                                    onChange={handleChange}
                                    onFocus={(e) => setSaveData(e.target.value)}
                                    onBlur={(e) => auditDates(e.target.value, 'phone')}
                                >
                                    {(inputProps) => (
                                        <input
                                            {...inputProps}
                                            placeholder={t('Телефон')}
                                            className={`baseInput ${errors.phone ? 'baseInputError' : ''}`}
                                            aria-label={"phone"}
                                            id="phone"
                                            name="phone"
                                        />
                                    )}
                                </InputMask>
                            </div>
                        </div>
                        <div className={styles.deliveryNP__row}>
                            <div className={styles.inputWrap}>
                                <label className={styles.formLabel}>{t('Місто доставки')}<span className={styles.requiredMark}>&nbsp;*</span></label>
                                <NovaPoshtaCities
                                    cityValue={cityValue}
                                    setCityValue={setCityValue}
                                    updateData={auditDates}
                                    error={errors.city}
                                />
                            </div>
                            <div className={styles.inputWrap}>
                                <label className={styles.formLabel}>{t('Відділення')}<span className={styles.requiredMark}>&nbsp;*</span></label>
                                <NovaPoshtaDepartments
                                    cityId={requiredNPValues?.city_ref}
                                    department={requiredNPValues?.address || ''}
                                    updateData={auditDates}
                                    error={errors.address}
                                />
                            </div>

                        </div>
                        <div className={styles.inputWrap}>
                            <label className={styles.formLabel}>{t('Об\'ємна вага, кг')}<span className={styles.requiredMark}>&nbsp;*</span></label>
                            <NovaPoshtaWeight
                                weight={requiredNPValues?.specified_weight || ''}
                                setWeight={(specified_weight) => setRequiredNPValues(prevValues => ({ ...prevValues, specified_weight }))}
                                auditDates={auditDates}
                                error={errors.specified_weight}
                                hasDepartment={!!requiredNPValues?.address_ref}
                            />
                        </div>

                        <DeliveryIPay isIPay={requiredNPValues?.payer === 'Sender'} auditDates={auditDates} />
                        <div className={styles.inputWrap}>
                            <label className={styles.formLabel}>
                                <span>{t('Оголошена вартість')}</span>
                                {estimatePriceHintText && (
                                    <>
                                        &nbsp;
                                        <InfoHint text={estimatePriceHintText} size={16} />
                                    </>
                                )}
                            </label>
                            <input
                                placeholder={t('Оголошена вартість')}
                                className={`baseInput ${errors.estimate_order_price ? 'baseInputError' : ''}`}
                                id="declared_order_price"
                                name="declared_order_price"
                                type="number"
                                onChange={handleChange}
                                value={values.declared_order_price}
                                onFocus={(e) => setSaveData(e.target.value)}
                                onBlur={(e) => auditDates(e.target.value, 'estimate_order_price')}
                                disabled
                            />
                        </div>
                        <div className={styles.paymentRow}>
                            <div className={styles.inputWrap}>
                                <label className={styles.formLabel}>{t('Сума до сплати')}</label>
                                <input placeholder={t('Сума до сплати')} id="postpaid_amount"
                                    className={`baseInput ${errors.postpaid_amount ? 'baseInputError' : ''}`}
                                    name="postpaid_amount"
                                    type="number"
                                    onChange={handlePostpaidAmountChange}
                                    value={values.postpaid_amount}
                                    onFocus={(e) => setSaveData(e.target.value)}
                                    onBlur={(e) => auditDates(e.target.value, 'postpaid_amount')}
                                    disabled
                                />
                            </div>
                            <PaymentMethod
                                isDisabled={isDelivered}
                                paymentMethod={values.payment_method}
                                onChange={(value) => {
                                    setFieldValue('payment_method', value);
                                    auditDates(value, 'payment_method');
                                }}
                            />
                        </div>
                        {values.payment_method === 'CASH' && <div>
                            <BackwardDelivery
                                withBackwardDelivery={values.with_backward_delivery}
                                onChange={(value) => {
                                    if (value) {
                                        setRequiredNPValues(prevValues => ({ ...prevValues, backward_amount: values.backward_amount }));
                                        if (values.backward_amount) auditDates({ 'with_backward_delivery': true, backward_amount: values.backward_amount });
                                    } else {
                                        setRequiredNPValues(prevValues => {
                                            const { backward_amount: _, ...restValues } = prevValues;
                                            return restValues;
                                        });
                                        setErrors(prevErrors => {
                                            const { backward_amount: _, ...restErrors } = prevErrors;
                                            return restErrors;
                                        });
                                        auditDates(value, 'with_backward_delivery');
                                    }
                                    setFieldValue('with_backward_delivery', value);
                                }}
                            />
                        </div>}
                        {values.payment_method === 'CASH' && <div className={styles.inputWrap}>
                            <label className={styles.formLabel}>{t('Сума зворотньої доставки')}</label>
                            <input
                                placeholder={t('Сума зворотньої доставки')}
                                className={`baseInput ${errors.backward_amount ? 'baseInputError' : ''}`}
                                id="backward_amount"
                                name="backward_amount"
                                type="number"
                                onChange={handleChange}
                                value={values.backward_amount}
                                onFocus={(e) => setSaveData(e.target.value)}
                                onBlur={(e) => auditDates({ with_backward_delivery: true, backward_amount: e.target.value })}
                                disabled={!values.with_backward_delivery}
                            />
                        </div>}
                        <div className={styles.inputWrap}>
                            <label className={styles.formLabel}>{t('Дата відправки')}</label>
                            <DateTimeField
                                date={values?.delivery_date}
                                name="delivery_date"
                                auditDates={(key, value) => {
                                    const date = new Date(value);
                                    const formattedDate = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
                                    setFieldValue(key, formattedDate);
                                    auditDates(formattedDate, key);
                                }}
                                dateOnly
                                placeholder="відправки"
                            />
                        </div>
                        <div className={`${styles.closedInput} ${styles.inputWrap}`}>
                            <label className={styles.formLabel}>{t('Орієнтовна вартість доставки')}</label>
                            <input
                                placeholder={t('Орієнтовна Вартість Доставки')}
                                className={'baseInput'}
                                id="declared_delivery_price"
                                name="declared_delivery_price"
                                type="number"
                                value={values.declared_delivery_price}
                                readOnly
                            />
                        </div>
                        </fieldset>
                        <div className={styles.inputWrap}>
                            <label className={styles.formLabel}>{t('Номер ТТН')}</label>
                            <div className={styles.transportNumber}>
                                <input
                                    placeholder={t('ТТН')}
                                    className={'baseInput'}
                                    id="ttn"
                                    name="ttn"
                                    type="number"
                                    value={values.ttn}
                                    readOnly
                                />
                                <CopyToClipboard text={values.ttn} className={`${styles.copyButton} click-effect`}>
                                    <button type='button' tabIndex={0}>
                                        <img src={copyIcon} alt="" />
                                    </button>
                                </CopyToClipboard>
                            </div>
                        </div>
                        <fieldset className={styles.lockGroup} disabled={isDelivered}>
                        <div className={styles.inputWrap}>
                            <label className={styles.formLabel}>{t('Коментар до доставки')}</label>
                            <textarea
                                cols="30"
                                rows="10"
                                placeholder={t('Коментар')}
                                id="comment"
                                name="comment"
                                onChange={handleChange}
                                style={{ fontSize: '1rem' }}
                                value={values.comment}
                                onFocus={(e) => setSaveData(e.target.value)}
                                onBlur={(e) => auditDates(e.target.value || null, 'comment')}
                            />
                        </div>
                        {!isDelivered && (<>
                        {(!values.ttn && !isAllRequiredValuesFilled && !!values.declared_order_price) && (
                            <p className={`${styles.caption} infoNote infoNote--tinted`}>{caption}</p>
                        )}
                        {(!values.ttn && !values.declared_order_price) && (
                            <p className={`${styles.caption} infoNote infoNote--tinted`}>{captionSum}</p>
                        )}
                        {(values.ttn && !isAllRequiredValuesFilled) && <p className={`${styles.caption} infoNote infoNote--tinted`}>{captionRefresh}</p>}
                        {(values.ttn && isAllRequiredValuesFilled && requiredNPValues && oldRequiredNPValues && areObjectsEqual(requiredNPValues, oldRequiredNPValues)) && (
                            ttnResult
                                ? <p className={`${styles.caption} infoNote infoNote--success`}>{ttnResult === 'created' ? t('ТТН створено') : t('ТТН оновлено')}</p>
                                : <p className={`${styles.caption} infoNote infoNote--tinted`}>{captionRefresh2}</p>
                        )}
                        {(values.ttn && isAllRequiredValuesFilled && requiredNPValues && oldRequiredNPValues && !areObjectsEqual(requiredNPValues, oldRequiredNPValues) && !serverError) && (
                            <p className={`${styles.caption} infoNote infoNote--tinted`}>{captionSaved}</p>
                        )}
                        </>)}
                        {serverError && (
                            <p className={styles.serverError}>ERROR: {serverError}</p>
                        )}
                        <div className={styles.action}>
                            {values.ttn ? (
                                <button
                                    className={'globalBtn'}
                                    type='submit'
                                    disabled={!isAllRequiredValuesFilled
                                        || isSubmitting
                                        || areObjectsEqual(requiredNPValues, oldRequiredNPValues) || !!serverError
                                    }
                                >
                                    <span>{t('Оновити ТТН')}</span>
                                </button>
                            ) : (
                                <button className={'globalBtn'} type='submit' disabled={!isAllRequiredValuesFilled || isSubmitting  || !!serverError}>
                                    <span>{t('Створити ТТН')}</span>
                                </button>
                            )}
                        </div>
                        </fieldset>
                    </div>
                </form>
                {!isDelivered && <Parser
                    values={{
                        first_name: values.first_name,
                        last_name: values.last_name,
                        middle_name: values.middle_name,
                        phone: values.phone,
                        city: cityValue,
                    }}
                    setValues={handleSetValues}
                    updateData={auditDates}
                    parserStyles={{ backgroundColor: '#F0B5B7' }}
                    hintText={DELIVERY_PARSER_HINT}
                />}

                {isDesktop && <ArrBack/>}
            </div>
            <div className="globalBtnWrap">
                <button className="globalBtn button-xs" onClick={nextPage}>
                    <span>{t('Далі')}</span>
                </button>
            </div>
        </div>
    )
}

export default DeliveryNP;