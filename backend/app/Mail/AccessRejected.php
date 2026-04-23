<?php

namespace App\Mail;

use App\Models\Proprietaire;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class AccessRejected extends Mailable
{
    use Queueable, SerializesModels;

    public $user;

    public function __construct(Proprietaire $user)
    {
        $this->user = $user;
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'SmartSyndic - Votre demande d\'accès a été refusée',
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.access-rejected',
        );
    }

    public function attachments(): array
    {
        return [];
    }
}
