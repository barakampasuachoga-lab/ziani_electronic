from django import forms
from django.contrib.auth.models import User
from django.contrib.auth.forms import UserCreationForm, AuthenticationForm

class UserRegisterForm(UserCreationForm):
    email = forms.EmailField(
        required=True,
        widget=forms.EmailInput(attrs={'class': 'form-control', 'placeholder': 'Email'})
    )
    
    class Meta:
        model = User
        fields = ['username', 'email', 'password1', 'password2']
        widgets = {
            'username': forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'Username'}),
        }
    
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.fields['password1'].widget.attrs.update({'class': 'form-control', 'placeholder': 'Password'})
        self.fields['password2'].widget.attrs.update({'class': 'form-control', 'placeholder': 'Confirm Password'})
    
    def clean_email(self):
        email = self.cleaned_data.get('email')
        if User.objects.filter(email=email).exists():
            raise forms.ValidationError("Email already exists")
        return email

class UserLoginForm(AuthenticationForm):
    username = forms.CharField(widget=forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'Username'}))
    password = forms.CharField(widget=forms.PasswordInput(attrs={'class': 'form-control', 'placeholder': 'Password'}))

class CheckoutForm(forms.Form):
    phone_number = forms.CharField(
        max_length=15,
        widget=forms.TextInput(attrs={
            'class': 'form-control',
            'placeholder': '2547XXXXXXXX',
            'autocomplete': 'tel'
        }),
        help_text='Enter your Safaricom number starting with 254'
    )
    
    def clean_phone_number(self):
        phone = self.cleaned_data.get('phone_number').replace(' ', '').replace('-', '')
        if not phone.startswith('254'):
            if phone.startswith('0'):
                phone = '254' + phone[1:]
            elif phone.startswith('7') or phone.startswith('1'):
                phone = '254' + phone
            else:
                raise forms.ValidationError('Invalid phone number format')
        if len(phone) != 12 or not phone[3:].isdigit():
            raise forms.ValidationError('Phone number must be 12 digits (e.g., 254712345678)')
        return phone