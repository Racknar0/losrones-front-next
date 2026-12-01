'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import HttpService from '@services/HttpService';
import { errorAlert, timerAlert } from '@helpers/alerts';
import useStore from '@store/useStore';
import { useRouter } from 'next/navigation';
import logoLogin from '@assets/logo-login.png';
import Spinner from '@admin-shared/spinner/Spinner';
import { getAssetSrc } from '@helpers/assetSrc';
import Swal from 'sweetalert2';
import './LoginModal.scss';

const httpService = new HttpService();

export default function LoginModal() {
  const login = useStore((state) => state.login);
  const logout = useStore((state) => state.logout);
  const token = useStore((state) => state.token);
  const router = useRouter();
  const dialogRef = useRef(null);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [tienda, setTienda] = useState('');
  const [loadingTiendas, setLoadingTiendas] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [tiendas, setTiendas] = useState([]);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => {
      if (dialog.contains(Swal.getContainer())) Swal.close();
      dialog.close();
    };
  }, []);

  useEffect(() => {
    if (!token || submitting) return;

    if (document.cookie.includes('auth_token=')) {
      router.replace('/dashboard/reportes');
    } else {
      logout();
    }
  }, [token, submitting, logout, router]);

  useEffect(() => {
    const fetchTiendas = async () => {
      try {
        const response = await httpService.getData('/stores');
        if (response.status === 200) {
          setTiendas(response.data);
        } else {
          console.error('Error:', response);
        }
      } catch (error) {
        console.error('Error:', error);
      } finally {
        setLoadingTiendas(false);
      }
    };

    fetchTiendas();
  }, []);

  const closeModal = () => {
    dialogRef.current.close();
    router.replace('/', { scroll: false });
  };

  const handleCancel = (event) => {
    event.preventDefault();
    closeModal();
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const data = {
      username,
      password,
      tienda,
    };

    if (!username || !password || !tienda) {
      errorAlert('Error', 'Por favor completa todos los campos', { target: dialogRef.current });
      return;
    }

    handleLogin(data);
  };

  const handleLogin = async (data) => {
    const target = dialogRef.current;
    try {
      setSubmitting(true);

      const response = await httpService.postData('/auth/login', data);

      if (response.status === 200 && target.open) {
        const authToken = response.data.token;
        login(authToken);
        await timerAlert('Bienvenido', 'Acceso exitoso', 2000, { target });
      }
    } catch (error) {
      console.error('Error:', error);
      if (target.open) {
        await errorAlert('Error', error.response?.data?.message || 'No se pudo iniciar sesión', { target });
        setUsername('');
        setPassword('');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="login-modal"
      aria-label="Iniciar sesión"
      onCancel={handleCancel}
    >
      <button className="login-modal__close" type="button" aria-label="Cerrar inicio de sesión" onClick={closeModal}>
        <span aria-hidden="true">×</span>
      </button>
      <div className="main_container_login">
        <div className="container_login">
          <div className="left_block_login">
            <div className="left_block_login_container">
              <Link href="/" replace scroll={false} className="left_block_brand" aria-label="Losrones, ir al inicio">
                <img src={getAssetSrc(logoLogin)} alt="" className="logo_login" />
                <span className="title_login">Losrones</span>
              </Link>

              <div className="left_block_greeting">
                <h2 className="greeting_login">Bienvenido</h2>
              </div>

              <div className="left_block_form">
                <form className="form_login" onSubmit={handleSubmit}>
                  <div className="input_group">
                    <label htmlFor="username" className="label label_email">
                      Username
                    </label>
                    <input
                      type="text"
                      className="input_text"
                      id="username"
                      autoComplete="username"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                    />
                  </div>

                  <div className="input_group">
                    <label htmlFor="password" className="label label_pass">
                      Password
                    </label>
                    <div className="password_field_wrapper">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        className="input_text input_text_password"
                        id="password"
                        autoComplete="current-password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                      />
                      <button
                        type="button"
                        className="password_toggle_btn"
                        aria-label={showPassword ? 'Ocultar password' : 'Mostrar password'}
                        onClick={() => setShowPassword((prev) => !prev)}
                      >
                        {showPassword ? (
                          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                            <path d="M3 3L21 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                            <path d="M10.6 10.6C10.2 11 10 11.5 10 12C10 13.1 10.9 14 12 14C12.5 14 13 13.8 13.4 13.4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                            <path d="M9.9 5.2C10.6 5.1 11.3 5 12 5C16.8 5 20.4 8.1 22 12C21.5 13.2 20.8 14.2 20 15.1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                            <path d="M6.2 6.2C4.5 7.4 3.2 9.1 2 12C3.6 15.9 7.2 19 12 19C13.8 19 15.4 18.6 16.8 17.8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                          </svg>
                        ) : (
                          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                            <path d="M2 12C3.6 8.1 7.2 5 12 5C16.8 5 20.4 8.1 22 12C20.4 15.9 16.8 19 12 19C7.2 19 3.6 15.9 2 12Z" stroke="currentColor" strokeWidth="2" />
                            <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2" />
                          </svg>
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="input_group">
                    <label htmlFor="tienda" className="label label_tienda">
                      Tienda
                    </label>
                    <select
                      className="input_select"
                      id="tienda"
                      required
                      value={tienda}
                      disabled={loadingTiendas}
                      onChange={(e) => setTienda(e.target.value)}
                    >
                      <option value="" disabled>
                        {loadingTiendas ? 'Cargando tiendas...' : 'Seleccionar tienda'}
                      </option>
                      {tiendas.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name}
                        </option>
                      ))}
                    </select>
                    {loadingTiendas && (
                      <div className="loading_tiendas_indicator" aria-live="polite">
                        <Spinner color="#ffffff" styles={{ width: '26px', height: '26px' }} />
                        <span>Cargando tiendas...</span>
                      </div>
                    )}
                  </div>

                  {submitting ? (
                    <div className="spinner_container">
                      <Spinner />
                    </div>
                  ) : (
                    <button type="submit" className="login_submit_btn" disabled={loadingTiendas}>
                      Iniciar sesión
                    </button>
                  )}
                </form>
              </div>
            </div>
          </div>

          <Link href="/" replace scroll={false} className="right_block_login" aria-label="Ir al inicio de Losrones">
            <div className="right_block_login_container">
              <img src={getAssetSrc(logoLogin)} alt="" className="logo_login" />
            </div>
          </Link>
        </div>
      </div>
    </dialog>
  );
}
