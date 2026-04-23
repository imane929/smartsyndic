<?php

namespace App\Mail;

use App\Models\Proprietaire;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class AccessApproved extends Mailable
{
    use Queueable, SerializesModels;

    public $user;
    public $activationUrl;

    public function __construct(Proprietaire $user, $token)
    {
        $this->user = $user;
        $this->activationUrl = url('/activate/' . $token);
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'SmartSyndic - Votre compte a été approuvé',
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.access-approved',
        );
    }

    public function attachments(): array
    {
        return [];
    }
}
